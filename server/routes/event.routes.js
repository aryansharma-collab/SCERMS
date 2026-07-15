const express = require('express');
const router = express.Router();
const eventController = require('../controllers/event.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const { createEventValidator, updateEventValidator, approveRejectValidator } = require('../validators/event.validator');

// All routes require authentication
router.use(authenticate);

// Event CRUD
router.get('/', eventController.getAll);
router.get('/:id', eventController.getById);
router.post('/', createEventValidator, validate, eventController.create);
router.put('/:id', updateEventValidator, validate, eventController.update);
router.delete('/:id', eventController.delete);

// State transitions
router.post('/:id/submit', eventController.submit);

// Admin-only actions
router.post('/:id/approve', authorize('admin'), approveRejectValidator, validate, eventController.approve);
router.post('/:id/reject', authorize('admin'), approveRejectValidator, validate, eventController.reject);

module.exports = router;
