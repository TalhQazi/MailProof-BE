const mongoose = require('mongoose');

const OrganizationMemberSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  org_id: { type: String, required: true },
  user_id: { type: String, required: true },
  role: { type: String, default: 'member' },
  permissions: [{ type: String }],
  invited_by: { type: String }
});

module.exports = mongoose.model('OrganizationMember', OrganizationMemberSchema);
