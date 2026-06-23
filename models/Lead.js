const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  company: { type: String },
  email: { type: String, required: true },
  phone: { type: String },
  industry: { type: String },
  volume: { type: String },
  useCase: { type: String },
  message: { type: String },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Lead', LeadSchema);
