const { Notice, DeliveryEvent, Acknowledgment, AuditLog } = require('../models');

exports.receiveMailProviderWebhook = async (req, res) => {
  try {
    const payload = req.body;
    const notice = await Notice.findOne({ id: payload.data?.notice_id });
    if (!notice) {
      return res.status(404).json({ error: 'Notice not found.' });
    }

    const newEvt = {
      id: 'evt_' + Date.now(),
      notice_id: notice.id,
      event_type: payload.event || 'provider.update',
      source: 'provider',
      timestamp: payload.timestamp ? new Date(payload.timestamp) : new Date(),
      metadata_json: payload.data || {}
    };

    if (payload.data?.status) {
      notice.status = payload.data.status;
      await notice.save();
    }

    await DeliveryEvent.create(newEvt);

    if (payload.event === 'notice.delivered') {
      notice.status = 'delivered';
      await notice.save();

      await Acknowledgment.create({
        id: 'ack_' + Date.now(),
        notice_id: notice.id,
        recipient_id: notice.recipient_id,
        method: payload.data?.delivery_method === 'email' ? 'view' : 'signature',
        ip: '198.51.100.' + Math.floor(10 + Math.random() * 200),
        user_agent: payload.data?.user_agent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        signature_file_key: payload.data?.recipient_signature ? `sig_${notice.id}.png` : null,
        verified_at: payload.timestamp ? new Date(payload.timestamp) : new Date()
      });
    }

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: notice.org_id,
      user_id: 'system',
      action: 'webhook_receive',
      object_type: 'notices',
      object_id: notice.id,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json({ success: true, event: newEvt });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
