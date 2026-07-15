const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(authenticate);
router.use(authorize('admin'));

router.get('/stats', reportController.getStats);
router.get('/utilisation', reportController.getUtilisation);
router.get('/events/export', reportController.exportEvents);

module.exports = router;
