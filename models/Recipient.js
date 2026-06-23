const mongoose = require('mongoose');

const RecipientSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  org_id: { type: String, required: true },
  name: { type: String, required: true },
  company: { type: String },
  address_json: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true }
  },
  email: { type: String },
  phone: { type: String },
  tags: [{ type: String }]
});

module.exports = mongoose.model('Recipient', RecipientSchema);
