const { Lead } = require('../models');

exports.createLead = async (req, res) => {
  try {
    const { name, company, email, phone, industry, volume, useCase, message } = req.body;
    const newLead = await Lead.create({
      id: 'lead_' + Date.now(),
      name,
      company,
      email,
      phone,
      industry,
      volume,
      useCase,
      message,
      created_at: new Date()
    });
    res.json(newLead);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
