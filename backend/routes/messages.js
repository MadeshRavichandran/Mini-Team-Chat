// backend/routes/messages.js
const express = require('express');
const mongoose = require('mongoose');
const Message = require('../models/Message');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/channels/:channelId/messages
 * Query params:
 *  - limit (default 30)
 *  - before (either ISO date string or messageId) => fetch messages older than this cursor
 *
 * Returns:
 *  { messages: [ ... ] } ordered oldest -> newest
 */
router.get('/:channelId/messages', requireAuth, async (req, res) => {
  try {
    const { channelId } = req.params;
    const limit = Math.min(parseInt(req.query.limit || '30', 10), 100);
    const before = req.query.before || null;

    // Validate channelId as ObjectId
    if (!mongoose.Types.ObjectId.isValid(channelId)) {
      return res.status(400).json({ messages: [], error: 'Invalid channel id' });
    }

    const filter = { channelId: mongoose.Types.ObjectId(channelId) };

    if (before) {
      // If before looks like an ISO date, use it directly
      const maybeTime = Date.parse(before);
      if (!Number.isNaN(maybeTime)) {
        filter.createdAt = { $lt: new Date(before) };
      } else {
        // Attempt to treat `before` as a message id
        if (mongoose.Types.ObjectId.isValid(before)) {
          // Find the message to get its createdAt
          const beforeMsg = await Message.findById(before).select('createdAt').lean();
          if (beforeMsg && beforeMsg.createdAt) {
            filter.createdAt = { $lt: beforeMsg.createdAt };
          } else {
            // Fallback: compare by _id (ObjectId) if createdAt unavailable
            filter._id = { $lt: mongoose.Types.ObjectId(before) };
          }
        } else {
          // Unknown `before` format -> return empty (safe)
          return res.json({ messages: [] });
        }
      }
    }

    const docs = await Message.find(filter)
      .sort({ createdAt: -1 }) // newest -> oldest
      .limit(limit)
      .populate('senderId', 'name avatarUrl')
      .lean();

    // Return oldest -> newest
    const messages = docs.reverse();
    return res.json({ messages });
  } catch (err) {
    console.error('messages route error', err);
    return res.status(500).json({ messages: [], error: 'Server error' });
  }
});

module.exports = router;
