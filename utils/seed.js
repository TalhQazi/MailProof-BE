const {
  User,
  Organization,
  OrganizationMember,
  Recipient,
  Notice,
  DeliveryJob,
  DeliveryEvent,
  Acknowledgment,
  EvidencePacket,
  AuditLog
} = require('../models');

async function seedDatabase() {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding initial data into MongoDB...');
      const seedUser = {
        id: 'usr_1',
        name: 'Sarah Jenkins',
        email: 'sarah.jenkins@lawfirm.com',
        password_hash: 'password123',
        phone: '+1 (555) 123-4567',
        mfa_enabled: true,
        status: 'active',
        created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      };
      await User.create(seedUser);

      const seedOrg = {
        id: 'org_1',
        name: 'Apex Legal Group LLP',
        dba: 'Apex Legal',
        plan_id: 'professional',
        billing_customer_id: 'cus_stripe_123',
        address: '100 Pine St, Suite 2400, San Francisco, CA 94111',
        industry: 'Legal Services',
        status: 'verified'
      };
      await Organization.create(seedOrg);

      await OrganizationMember.create({
        id: 'mem_1',
        org_id: 'org_1',
        user_id: 'usr_1',
        role: 'admin',
        permissions: ['*'],
        invited_by: null
      });

      console.log('Seeding finished successfully.');
    }
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}

module.exports = { seedDatabase };
