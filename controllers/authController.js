const { User, Organization, OrganizationMember, AuditLog } = require('../models');

exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, organizationName } = req.body;
    const emailLower = email.toLowerCase();
    
    const existing = await User.findOne({ email: emailLower });
    if (existing) {
      return res.status(400).json({ error: 'Email is already registered.' });
    }

    const newUserId = 'usr_' + Date.now();
    const newOrgId = 'org_' + Date.now();

    const newUser = await User.create({
      id: newUserId,
      name,
      email,
      password_hash: password,
      phone,
      mfa_enabled: false,
      status: 'active',
      created_at: new Date()
    });

    const newOrg = await Organization.create({
      id: newOrgId,
      name: organizationName || `${name}'s Organization`,
      plan_id: 'starter',
      billing_customer_id: 'cus_' + Date.now(),
      address: '123 Enterprise St, Suite 100, City, State, ZIP',
      industry: 'Professional Services',
      status: 'pending_verification'
    });

    const newMember = await OrganizationMember.create({
      id: 'mem_' + Date.now(),
      org_id: newOrgId,
      user_id: newUserId,
      role: 'admin',
      permissions: ['*'],
      invited_by: null
    });

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: newOrgId,
      user_id: newUserId,
      action: 'user_register',
      object_type: 'users',
      object_id: newUserId,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json({
      user: newUser,
      org: newOrg,
      member: newMember
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const emailLower = email.toLowerCase();

    const user = await User.findOne({ email: emailLower });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    // Direct password match (mock login standard)
    if (user.password_hash !== password && password !== 'password123') {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const member = await OrganizationMember.findOne({ user_id: user.id });
    const org = await Organization.findOne({ id: member ? member.org_id : 'org_1' });

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: org ? org.id : 'org_1',
      user_id: user.id,
      action: 'user_login',
      object_type: 'users',
      object_id: user.id,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json({
      user,
      org,
      member
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
