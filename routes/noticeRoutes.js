const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');

router.get('/', noticeController.getNotices);
router.post('/', noticeController.createNotice);
router.post('/:id/documents', noticeController.uploadDocument);
router.post('/:id/send', noticeController.sendNotice);
router.get('/:id/events', noticeController.getNoticeEvents);
router.post('/:id/evidence', noticeController.createEvidence);

module.exports = router;
