const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  org_id: { type: String },
  user_id: { type: String },
  action: { type: String, required: true },
  object_type: { type: String },
  object_id: { type: String },
  ip: { type: String },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
