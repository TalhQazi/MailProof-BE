const mongoose = require('mongoose');

const NoticeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  org_id: { type: String, required: true },
  created_by: { type: String, required: true },
  title: { type: String, required: true },
  status: { type: String, default: 'queued' },
  delivery_method: { type: String, required: true },
  recipient_id: { type: String, required: true },
  created_at: { type: Date, default: Date.now },
  document_hash: { type: String },
  filename: { type: String }
});

module.exports = mongoose.model('Notice', NoticeSchema);
