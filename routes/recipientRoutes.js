const express = require('express');
const router = express.Router();
const recipientController = require('../controllers/recipientController');

router.get('/', recipientController.getRecipients);
router.post('/', recipientController.createRecipient);

module.exports = router;
