const { Notice, Recipient, Acknowledgment, AuditLog, DeliveryEvent, DeliveryJob } = require('../models');
const twilio = require('twilio');
const sgMail = require('@sendgrid/mail');

// Set SendGrid API Key if available
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Instantiate Twilio Client if available
let twilioClient;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

function simulateNoticePipeline(noticeId, method) {
  let step = 0;
  let states = [];

  if (method === 'email' || method === 'sms') {
    states = [
      { status: 'mailed', desc: `Digital transmission initiated via ${method.toUpperCase()} server.` },
      { status: 'delivered', desc: `Delivered to recipient endpoint. Recipient opened document.`, isFinal: true }
    ];
  } else {
    states = [
      { status: 'accepted', desc: 'USPS Print Provider accepted document formatting and print layouts.' },
      { status: 'mailed', desc: 'Physical notice envelope printed, sorted, and handed off to postal carrier.' },
      { status: 'in transit', desc: 'Certified envelope package scanned at sorting facility.' },
      { status: 'delivered', desc: 'Delivered. Recipient signed and certified delivery record created.', isFinal: true }
    ];
  }

  const intervalId = setInterval(async () => {
    try {
      const notice = await Notice.findOne({ id: noticeId });
      if (!notice) {
        clearInterval(intervalId);
        return;
      }

      const currentState = states[step];
      notice.status = currentState.status;
      await notice.save();

      const newEvt = {
        id: 'evt_' + Date.now() + '_' + step,
        notice_id: noticeId,
        event_type: currentState.status,
        source: ['accepted', 'mailed', 'in transit', 'delivered'].includes(currentState.status) ? 'provider' : 'system',
        timestamp: new Date(),
        metadata_json: { desc: currentState.desc }
      };

      // Real integration hooks when status is first dispatched (mailed)
      if (currentState.status === 'mailed') {
        const recipient = await Recipient.findOne({ id: notice.recipient_id });
        const noticeLink = `http://localhost:5173/#/dashboard/notice/${notice.id}`;

        if ((method === 'email' || method === 'hybrid') && recipient && recipient.email) {
          if (process.env.SENDGRID_API_KEY) {
            try {
              await sgMail.send({
                to: recipient.email,
                from: process.env.SENDGRID_FROM_EMAIL || 'notices@mailproofs.com',
                subject: `Certified Legal Notice: ${notice.title}`,
                text: `Dear ${recipient.name},\n\nYou have been dispatched a certified notice. Please view and verify receipt by clicking the link: ${noticeLink}\n\nDocument Checksum (SHA-256): ${notice.document_hash}\n\nBest regards,\nMailProofs® Secure Vault`,
                html: `<div style="font-family: sans-serif; padding: 20px; color: #111;">
                  <h2>Certified Legal Notice</h2>
                  <p>Dear <strong>${recipient.name}</strong>,</p>
                  <p>You have been dispatched a certified notice on behalf of our client.</p>
                  <p style="margin: 20px 0;"><a href="${noticeLink}" style="background: #D4AF37; color: #000; padding: 10px 20px; text-decoration: none; font-weight: bold; border-radius: 5px;">View & Verify Notice</a></p>
                  <p style="font-size: 11px; color: #666;">Document Checksum (SHA-256): <code>${notice.document_hash}</code></p>
                  <hr style="border: none; border-top: 1px solid #eee; margin: 25px 0;"/>
                  <p style="font-size: 10px; color: #999;">Sent via MailProofs® Secure Dispatch Vault.</p>
                </div>`
              });
              console.log(`[SendGrid] Successfully sent certified notice email to ${recipient.email}`);
            } catch (err) {
              console.error('[SendGrid] Error sending email:', err);
            }
          } else {
            console.log(`[SendGrid Simulation] Sending certified notice email to ${recipient.email}`);
          }
        }

        if ((method === 'sms' || method === 'hybrid') && recipient && recipient.phone) {
          if (twilioClient && process.env.TWILIO_PHONE_NUMBER) {
            try {
              await twilioClient.messages.create({
                body: `Certified Notice: You have been sent "${notice.title}". Please verify receipt: ${noticeLink}`,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: recipient.phone
              });
              console.log(`[Twilio] Successfully sent certified notice SMS to ${recipient.phone}`);
            } catch (err) {
              console.error('[Twilio] Error sending SMS:', err);
            }
          } else {
            console.log(`[Twilio Simulation] Sending certified notice SMS to ${recipient.phone}`);
          }
        }
      }

      if (currentState.status === 'delivered') {
        const recipient = await Recipient.findOne({ id: notice.recipient_id });
        newEvt.metadata_json.signature_name = recipient ? recipient.name : 'Recipient';
        newEvt.metadata_json.location = recipient ? `${recipient.address_json.city}, ${recipient.address_json.state}` : 'San Francisco, CA';

        await Acknowledgment.create({
          id: 'ack_' + Date.now(),
          notice_id: noticeId,
          recipient_id: notice.recipient_id,
          method: ['email', 'sms'].includes(method) ? 'view' : 'signature',
          ip: '198.51.100.' + Math.floor(10 + Math.random() * 200),
          user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          signature_file_key: 'sig_' + noticeId + '.png',
          verified_at: new Date()
        });

        await AuditLog.create({
          id: 'aud_' + Date.now() + '_del',
          org_id: notice.org_id,
          user_id: 'system',
          action: 'notice_delivery_success',
          object_type: 'notices',
          object_id: noticeId,
          ip: '127.0.0.1',
          created_at: new Date()
        });
      }

      await DeliveryEvent.create(newEvt);

      if (currentState.isFinal) {
        await DeliveryJob.findOneAndUpdate({ notice_id: noticeId }, { status: 'completed' });
        clearInterval(intervalId);
      }
      step++;
    } catch (err) {
      console.error('Error in notice pipeline simulation:', err);
      clearInterval(intervalId);
    }
  }, 5000);
}

module.exports = { simulateNoticePipeline };
