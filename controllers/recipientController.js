const { Recipient } = require('../models');

exports.getRecipients = async (req, res) => {
  try {
    const { org_id } = req.query;
    const list = await Recipient.find(org_id ? { org_id } : {});
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createRecipient = async (req, res) => {
  try {
    const { org_id, name, company, address_json, email, phone, tags } = req.body;
    const newRec = await Recipient.create({
      id: 'rec_' + Date.now(),
      org_id: org_id || 'org_1',
      name,
      company,
      address_json,
      email,
      phone,
      tags
    });
    res.json(newRec);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
