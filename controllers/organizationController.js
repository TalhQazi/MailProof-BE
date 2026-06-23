const { Organization, AuditLog } = require('../models');

exports.updateOrganization = async (req, res) => {
  try {
    const { orgId, name, dba, address, industry, plan_id, status } = req.body;
    
    const org = await Organization.findOne({ id: orgId });
    if (!org) {
      return res.status(404).json({ error: 'Organization not found.' });
    }

    if (name !== undefined) org.name = name;
    if (dba !== undefined) org.dba = dba;
    if (address !== undefined) org.address = address;
    if (industry !== undefined) org.industry = industry;
    if (plan_id !== undefined) org.plan_id = plan_id;
    if (status !== undefined) org.status = status;

    await org.save();

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: orgId,
      user_id: 'system',
      action: 'org_settings_update',
      object_type: 'organizations',
      object_id: orgId,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json(org);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
