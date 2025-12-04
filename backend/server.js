//server.js
require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');
const cookie = require('cookie');
const jwt = require('jsonwebtoken');

const authRoutes = require('./routes/auth');
const channelRoutes = require('./routes/channels');
const messageRoutes = require('./routes/messages');

const Message = require('./models/Message');
const Channel = require('./models/Channel');
const User = require('./models/User');

const { cookieName } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);

app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

app.use('/api/auth', authRoutes);
app.use('/api/channels', channelRoutes);
app.use('/api', messageRoutes);

// connect DB
mongoose.connect(process.env.MONGO_URI, { })
  .then(() => console.log('Mongo connected'))
  .catch(err => { console.error('Mongo error', err); process.exit(1); });

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

/**
 * Presence maps
 * userId -> Set(socketId)
 * channelId -> Set(userId)
 */
const userSockets = new Map(); // Map<string, Set<string>>
const userJoinedChannels = new Map(); // Map<string, Set<string>> map userId -> channels joined
const channelUsers = new Map(); // Map<channelId, Set<userId>>

// helper for broadcasting presence updates for a channel
function broadcastPresence(channelId) {
  const set = channelUsers.get(channelId);
  const online = set ? Array.from(set) : [];
  io.to(channelId).emit('presence_update', { channelId, onlineUserIds: online });
}

// Socket auth via cookie
io.use((socket, next) => {
  try {
    const raw = socket.handshake.headers.cookie;
    if (!raw) return next(new Error('No cookie'));
    const parsed = cookie.parse(raw || '');
    const token = parsed[cookieName];
    if (!token) return next(new Error('No token'));
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = payload;
    return next();
  } catch (err) {
    console.error('socket auth error', err.message);
    return next(new Error('Unauthorized'));
  }
});

io.on('connection', (socket) => {
  const user = socket.user;
  const userId = user.id.toString();
  // add socket
  if (!userSockets.has(userId)) userSockets.set(userId, new Set());
  userSockets.get(userId).add(socket.id);

  // ensure userJoinedChannels entry
  if (!userJoinedChannels.has(userId)) userJoinedChannels.set(userId, new Set());

  console.log('socket connected', userId, socket.id);

  // client will emit join_channel when user opens channel
  socket.on('join_channel', async ({ channelId }) => {
    try {
      socket.join(channelId);
      // mark user->channel
      userJoinedChannels.get(userId).add(channelId);
      if (!channelUsers.has(channelId)) channelUsers.set(channelId, new Set());
      channelUsers.get(channelId).add(userId);

      // broadcast presence update for this channel
      broadcastPresence(channelId);
    } catch (err) {
      console.error(err);
    }
  });

  socket.on('leave_channel', ({ channelId }) => {
    socket.leave(channelId);
    userJoinedChannels.get(userId).delete(channelId);
    const set = channelUsers.get(channelId);
    if (set) {
      set.delete(userId);
      broadcastPresence(channelId);
    }
  });

  socket.on('send_message', async ({ channelId, text }) => {
    try {
      if (!text || !channelId) return;
      const msg = await Message.create({ channelId, senderId: userId, text });
      await msg.populate('senderId', 'name avatarUrl');
      io.to(channelId).emit('message', msg);
    } catch (err) {
      console.error('send_message error', err);
    }
  });

  // optional typing event
  socket.on('typing', ({ channelId, isTyping }) => {
    socket.to(channelId).emit('user_typing', { channelId, userId, isTyping });
  });

  socket.on('disconnect', () => {
    console.log('socket disconnect', userId, socket.id);
    const set = userSockets.get(userId);
    if (set) {
      set.delete(socket.id);
      if (set.size === 0) {
        userSockets.delete(userId);
        // remove user from all joined channels and broadcast presence
        const channels = userJoinedChannels.get(userId) || new Set();
        for (const ch of channels) {
          const chset = channelUsers.get(ch);
          if (chset) {
            chset.delete(userId);
            broadcastPresence(ch);
          }
        }
        userJoinedChannels.delete(userId);
      }
    }
  });
});

const port = process.env.PORT || 4000;
server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
