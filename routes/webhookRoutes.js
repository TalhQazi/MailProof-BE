const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

router.post('/mail-provider', webhookController.receiveMailProviderWebhook);

module.exports = router;
