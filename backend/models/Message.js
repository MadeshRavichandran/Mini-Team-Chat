const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MessageSchema = new Schema({
  channelId: { type: Schema.Types.ObjectId, ref: 'Channel', required: true, index: true },
  senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, index: true },
  editedAt: { type: Date },
  deleted: { type: Boolean, default: false }
},{ timestamps: true });

module.exports = mongoose.model('Message', MessageSchema);
