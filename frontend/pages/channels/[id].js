// frontend/pages/channels/[id].js
import { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { useRouter } from 'next/router';
import { UserContext } from '../_app';
import BootstrapSidebar from '../../components/BootstrapSidebar';
import BootstrapMessageList from '../../components/BootstrapMessageList';
import BootstrapComposer from '../../components/BootstrapComposer';
import BootstrapRightbar from '../../components/BootstrapRightbar';

let socket;
let currentRoom = null; // track which room we joined

export default function ChannelChat() {
  const { user } = useContext(UserContext);
  const router = useRouter();
  const { id } = router.query;

  // SAFE defaults: use env if present, otherwise fallback to localhost dev server
  const api = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace(/\/+$/, '');
  const socketUrl = (process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000').replace(/\/+$/, '');

  const [channels, setChannels] = useState([]);
  const [channel, setChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => { if (user) fetchChannels(); }, [user]);

  useEffect(() => {
    if (!user || !id) return;

    // whenever channel id changes: clear messages and load new channel/messages
    setMessages([]); // clear old messages
    setHasMore(true);

    fetchChannel();
    fetchMessages(); // loads recent messages for this channel

    // init socket once if needed
    if (!socket) {
      socket = io(socketUrl, { withCredentials: true });
      socket.on('connect_error', e => console.error('socket', e));
      socket.on('message', (msg) => {
        if (!msg) return;
        const msgChannel = (msg.channelId && msg.channelId.toString) ? msg.channelId.toString() : msg.channelId;
        if (msgChannel === id || msgChannel === id?.toString()) {
          setMessages(prev => [...prev, msg]);
        }
      });
      socket.on('presence_update', ({ channelId, onlineUserIds }) => {
        if (channelId === id) setOnlineUsers(onlineUserIds || []);
      });
    }

    // if previously joined a different room, leave it
    if (currentRoom && socket && currentRoom !== id) {
      socket.emit('leave_channel', { channelId: currentRoom });
    }

    // join new channel room
    if (socket) {
      socket.emit('join_channel', { channelId: id });
      currentRoom = id;
    }

    // cleanup on unmount or id change
    return () => {
      if (socket && id) {
        socket.emit('leave_channel', { channelId: id });
      }
      currentRoom = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, id]);

  // ========== helper: build URL safely ==========
  function buildUrl(path) {
    // path should start with /, e.g. '/channels'
    return api + path;
  }

  // ========== API calls (use axios params) ==========
  async function fetchChannels() {
    try {
      const url = buildUrl('/channels');
      const res = await axios.get(url, { withCredentials: true });
      setChannels(res.data.channels || []);
    } catch (e) {
      console.error('fetchChannels error', e?.response?.status, e?.response?.data || e.message);
    }
  }

  async function fetchChannel() {
    if (!id) return;
    try {
      const url = buildUrl(`/channels/${id}`);
      const res = await axios.get(url, { withCredentials: true });
      setChannel(res.data.channel || null);
    } catch (e) {
      console.error('fetchChannel error', e?.response?.status, e?.response?.data || e.message);
    }
  }

  // robust fetchMessages using axios params rather than manual string concat
  async function fetchMessages(before = null) {
    if (!id) return;
    setLoadingHistory(true);
    try {
      const url = buildUrl(`/channels/${id}/messages`);
      const params = { limit: 30 };
      if (before) params.before = before;

      const res = await axios.get(url, { params, withCredentials: true });

      // server expected shape: { messages: [ ... ] } (oldest -> newest)
      if (before) {
        const older = res.data.messages || [];
        if (older.length === 0) setHasMore(false);
        else setMessages(prev => [...older, ...prev]); // prepend older
      } else {
        setMessages(res.data.messages || []);
      }
    } catch (err) {
      console.error('fetchMessages error', err?.response?.status, err?.response?.data || err.message);
    } finally {
      setLoadingHistory(false);
    }
  }

  // send message (optimistic UI)
  function sendMessage() {
    if (!text || !socket) return;
    const temp = {
      _id: `t-${Date.now()}`,
      senderId: { _id: user?.id, name: user?.name },
      text,
      createdAt: new Date().toISOString(),
      channelId: id
    };
    setMessages(prev => [...prev, temp]);
    socket.emit('send_message', { channelId: id, text });
    setText('');
  }

  // create channel - refresh list and optionally open it
  async function createChannel(name) {
    try {
      const url = buildUrl('/channels');
      const res = await axios.post(url, { name }, { withCredentials: true });
      // refresh channel list
      await fetchChannels();
      const created = res.data.channel || (res.data && res.data.channels && res.data.channels[0]) || null;
      if (created && (created.id || created._id)) {
        const createdId = created.id || created._id;
        router.push(`/channels/${createdId}`);
      }
    } catch (e) {
      console.error('createChannel error', e?.response?.status, e?.response?.data || e.message);
    }
  }

  // load older messages (pass ISO string or id)
  async function loadOlder() {
    if (messages.length === 0) return;
    const first = messages[0];
    const cursor = first?.createdAt ? new Date(first.createdAt).toISOString() : first?._id;
    await fetchMessages(cursor);
  }

  // Logout helper used by sidebar
  async function handleLogout() {
    try {
      const url = buildUrl('/auth/logout');
      await axios.post(url, {}, { withCredentials: true });
    } catch (e) {
      console.error('logout error', e?.response?.status, e?.response?.data || e.message);
    } finally {
      window.location.href = '/';
    }
  }

  return (
    <div className="container-fluid p-3" style={{height:'100vh'}}>
      <div className="row h-100">
        <div className="col-12 col-md-3">
          <BootstrapSidebar channels={channels} onCreate={createChannel} onLogout={handleLogout} />
        </div>

        <div className="col-12 col-md-6 d-flex flex-column">
          <div className="bg-dark text-white d-flex justify-content-between align-items-center p-3 rounded" style={{marginBottom:8}}>
            <div>
              <div className="h5 mb-0">#{channel?.name || 'channel'}</div>
              <div className="small text-muted">{channel?.membersCount ?? 0} members</div>
            </div>
            <div>
              <button className="btn btn-sm btn-outline-light me-2" onClick={() => navigator.clipboard?.writeText(window.location.href)}>Share</button>
            </div>
          </div>

          <div style={{flex:1, background:'rgba(255,255,255,0.02)', borderRadius:8, display:'flex', flexDirection:'column', overflow:'hidden'}}>
            <div style={{flex:1}}>
              {hasMore && <div className="text-center"><button className="btn btn-link text-muted" onClick={loadOlder}>{loadingHistory ? 'Loading...' : 'Load older messages'}</button></div>}
              <BootstrapMessageList messages={messages} meId={user?.id} />
            </div>

            <BootstrapComposer text={text} setText={setText} onSend={sendMessage} />
          </div>
        </div>

        <div className="col-12 col-md-3">
          <BootstrapRightbar online={onlineUsers} meId={user?.id} />
        </div>
      </div>
    </div>
  );
}
