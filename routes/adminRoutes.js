const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.post('/users/:id/toggle-status', adminController.toggleUserStatus);
router.post('/orgs/:id/toggle-verify', adminController.toggleOrgVerify);

module.exports = router;
