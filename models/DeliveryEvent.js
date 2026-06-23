const mongoose = require('mongoose');

const DeliveryEventSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  notice_id: { type: String, required: true },
  event_type: { type: String, required: true },
  source: { type: String },
  timestamp: { type: Date, default: Date.now },
  metadata_json: {
    desc: { type: String },
    location: { type: String },
    signature_name: { type: String }
  }
});

module.exports = mongoose.model('DeliveryEvent', DeliveryEventSchema);
