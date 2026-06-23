const mongoose = require('mongoose');

const EvidencePacketSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  notice_id: { type: String, required: true },
  packet_s3_key: { type: String },
  sha256_hash: { type: String },
  generated_by: { type: String },
  generated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('EvidencePacket', EvidencePacketSchema);
