const mongoose = require('mongoose');

const OrganizationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  dba: { type: String },
  plan_id: { type: String, default: 'starter' },
  billing_customer_id: { type: String },
  address: { type: String },
  industry: { type: String },
  status: { type: String, default: 'pending_verification' }
});

module.exports = mongoose.model('Organization', OrganizationSchema);
