const { User, Organization, AuditLog } = require('../models');

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findOne({ id: req.params.id });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    user.status = user.status === 'active' ? 'suspended' : 'active';
    await user.save();

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: 'org_1',
      user_id: 'usr_1',
      action: 'user_status_changed',
      object_type: 'users',
      object_id: user.id,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.toggleOrgVerify = async (req, res) => {
  try {
    const org = await Organization.findOne({ id: req.params.id });
    if (!org) return res.status(404).json({ error: 'Org not found.' });
    org.status = org.status === 'verified' ? 'pending_verification' : 'verified';
    await org.save();

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: org.id,
      user_id: 'usr_1',
      action: 'org_verification_changed',
      object_type: 'organizations',
      object_id: org.id,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json(org);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
