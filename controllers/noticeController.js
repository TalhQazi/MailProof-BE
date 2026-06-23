const {
  Notice,
  AuditLog,
  DeliveryJob,
  DeliveryEvent,
  EvidencePacket
} = require('../models');
const { simulateNoticePipeline } = require('../utils/pipeline');

exports.getNotices = async (req, res) => {
  try {
    const { org_id } = req.query;
    const list = await Notice.find(org_id ? { org_id } : {});
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createNotice = async (req, res) => {
  try {
    const { org_id, created_by, title, delivery_method, recipient_id, filename } = req.body;
    const noticesCount = await Notice.countDocuments();
    const noticeId = 'ntc_' + (1000 + noticesCount + 1);
    const docHash = Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');

    const newNotice = await Notice.create({
      id: noticeId,
      org_id: org_id || 'org_1',
      created_by: created_by || 'usr_1',
      title,
      status: 'queued',
      delivery_method,
      recipient_id,
      created_at: new Date(),
      document_hash: docHash,
      filename: filename || 'Notice_Document.pdf'
    });

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: org_id || 'org_1',
      user_id: created_by || 'usr_1',
      action: 'notice_create',
      object_type: 'notices',
      object_id: noticeId,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    const jobId = 'job_' + Date.now();
    const trackingNumber = delivery_method === 'email'
      ? `MP-EM-${Math.floor(100000 + Math.random()*900000)}`
      : `USPS-9405-5000-0000-0023-${Math.floor(10 + Math.random()*89)}`;

    await DeliveryJob.create({
      id: jobId,
      notice_id: noticeId,
      provider: delivery_method === 'email' ? 'MailProofs Email Engine' : 'USPS APIs',
      provider_job_id: trackingNumber,
      status: 'active',
      cost: delivery_method === 'email' ? 0.10 : 7.50,
      submitted_at: new Date()
    });

    await DeliveryEvent.create({
      id: 'evt_' + Date.now(),
      notice_id: noticeId,
      event_type: 'queued',
      source: 'system',
      timestamp: new Date(),
      metadata_json: { desc: 'Notice created in system and queued for processing.' }
    });

    // Start simulation pipeline asynchronously
    simulateNoticePipeline(noticeId, delivery_method);

    res.json(newNotice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.uploadDocument = async (req, res) => {
  try {
    const noticeId = req.params.id;
    const { filename } = req.body;
    const notice = await Notice.findOne({ id: noticeId });
    if (!notice) {
      return res.status(404).json({ error: 'Notice not found.' });
    }

    const documentId = 'doc_' + Date.now();
    const signedUrl = `https://storage.mailproofs.com/upload/${documentId}?signature=${Math.random().toString(36).substring(2, 12)}`;

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: notice.org_id,
      user_id: notice.created_by || 'system',
      action: 'document_upload',
      object_type: 'notices',
      object_id: noticeId,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json({
      notice_id: noticeId,
      document_id: documentId,
      filename: filename || 'uploaded_document.pdf',
      upload_url: signedUrl,
      expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.sendNotice = async (req, res) => {
  try {
    const noticeId = req.params.id;
    const notice = await Notice.findOne({ id: noticeId });
    if (!notice) {
      return res.status(404).json({ error: 'Notice not found.' });
    }

    notice.status = 'mailed';
    await notice.save();

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: notice.org_id,
      user_id: notice.created_by || 'system',
      action: 'notice_send',
      object_type: 'notices',
      object_id: noticeId,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json(notice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getNoticeEvents = async (req, res) => {
  try {
    const list = await DeliveryEvent.find({ notice_id: req.params.id }).sort({ timestamp: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createEvidence = async (req, res) => {
  try {
    const noticeId = req.params.id;
    const { user_id } = req.body;
    
    const notice = await Notice.findOne({ id: noticeId });
    if (!notice) return res.status(404).json({ error: 'Notice not found.' });

    let packet = await EvidencePacket.findOne({ notice_id: noticeId });
    if (packet) return res.json(packet);

    const packetId = 'evp_' + Math.random().toString(36).substring(2, 9) + Math.floor(1000 + Math.random()*9000);
    const packetHash = Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');

    packet = await EvidencePacket.create({
      id: packetId,
      notice_id: noticeId,
      packet_s3_key: `evidence/${packetId}.pdf`,
      sha256_hash: packetHash,
      generated_by: user_id || 'usr_1',
      generated_at: new Date()
    });

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: notice.org_id,
      user_id: user_id || 'usr_1',
      action: 'evidence_export',
      object_type: 'evidence_packets',
      object_id: packet.id,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json(packet);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
