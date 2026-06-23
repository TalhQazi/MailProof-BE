const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./config/db');
const { seedDatabase } = require('./utils/seed');

// Import models for global state query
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
  AuditLog,
  Lead
} = require('./models');

// Import Routers
const authRoutes = require('./routes/authRoutes');
const recipientRoutes = require('./routes/recipientRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const webhookRoutes = require('./routes/webhookRoutes');
const billingRoutes = require('./routes/billingRoutes');
const leadRoutes = require('./routes/leadRoutes');
const adminRoutes = require('./routes/adminRoutes');
const organizationRoutes = require('./routes/organizationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB().then(() => {
  // Seed Database if empty
  seedDatabase();
});

app.use(cors());
app.use(bodyParser.json());

// Global State sync API (used by store.js checkBackendAndSync)
app.get('/api/state', async (req, res) => {
  try {
    const users = await User.find();
    const organizations = await Organization.find();
    const organization_members = await OrganizationMember.find();
    const recipients = await Recipient.find();
    const notices = await Notice.find();
    const delivery_jobs = await DeliveryJob.find();
    const delivery_events = await DeliveryEvent.find();
    const acknowledgments = await Acknowledgment.find();
    const evidence_packets = await EvidencePacket.find();
    const audit_logs = await AuditLog.find();
    const leads = await Lead.find();

    res.json({
      users,
      organizations,
      organization_members,
      recipients,
      notices,
      delivery_jobs,
      delivery_events,
      acknowledgments,
      evidence_packets,
      audit_logs,
      leads
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mount modular routes
app.use('/api/auth', authRoutes);
app.use('/api/recipients', recipientRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/orgs', organizationRoutes);

// Start Express Server
app.listen(PORT, () => {
  console.log(`MailProofs API Server is running on port ${PORT}.`);
});
