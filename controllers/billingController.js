const stripe = require('stripe');
const { AuditLog } = require('../models');

let stripeInstance;
if (process.env.STRIPE_SECRET_KEY) {
  stripeInstance = stripe(process.env.STRIPE_SECRET_KEY);
}

exports.createCheckout = async (req, res) => {
  try {
    const { orgId, plan_id, amount, currency } = req.body;

    if (stripeInstance) {
      const session = await stripeInstance.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: currency || 'usd',
              product_data: {
                name: `MailProofs ${plan_id ? plan_id.toUpperCase() : 'Starter'} Plan Subscription`,
              },
              unit_amount: amount ? Math.round(amount * 100) : 4900, // unit amount in cents
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `http://localhost:5173/#/dashboard?checkout_success=true&plan_id=${plan_id || 'professional'}`,
        cancel_url: 'http://localhost:5173/#/dashboard?checkout_cancel=true',
      });

      await AuditLog.create({
        id: 'aud_' + Date.now(),
        org_id: orgId,
        user_id: 'system',
        action: 'billing_checkout_create',
        object_type: 'billing_sessions',
        object_id: session.id,
        ip: req.ip || '127.0.0.1',
        created_at: new Date()
      });

      return res.json({
        checkout_session_id: session.id,
        url: session.url,
        plan_id: plan_id || 'starter',
        amount: amount || 0,
        currency: currency || 'usd',
        status: 'created'
      });
    }

    // Fallback local simulation
    const sessionId = 'cs_' + Math.random().toString(36).substring(2, 12);
    const url = `http://localhost:5173/#/dashboard?checkout_success=true&plan_id=${plan_id || 'professional'}`;

    await AuditLog.create({
      id: 'aud_' + Date.now(),
      org_id: orgId,
      user_id: 'system',
      action: 'billing_checkout_create',
      object_type: 'billing_sessions',
      object_id: sessionId,
      ip: req.ip || '127.0.0.1',
      created_at: new Date()
    });

    res.json({
      checkout_session_id: sessionId,
      url,
      plan_id: plan_id || 'starter',
      amount: amount || 0,
      currency: currency || 'usd',
      status: 'created'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
