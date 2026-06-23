const mongoose = require('mongoose');

const AcknowledgmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  notice_id: { type: String, required: true },
  recipient_id: { type: String, required: true },
  method: { type: String },
  ip: { type: String },
  user_agent: { type: String },
  signature_file_key: { type: String },
  verified_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Acknowledgment', AcknowledgmentSchema);
