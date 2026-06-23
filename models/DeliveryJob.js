const mongoose = require('mongoose');

const DeliveryJobSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  notice_id: { type: String, required: true },
  provider: { type: String },
  provider_job_id: { type: String },
  status: { type: String, default: 'active' },
  cost: { type: Number, default: 0 },
  submitted_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DeliveryJob', DeliveryJobSchema);
