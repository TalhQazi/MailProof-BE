const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');

router.post('/checkout', billingController.createCheckout);

module.exports = router;
