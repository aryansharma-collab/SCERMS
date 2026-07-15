const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resource.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const { createResourceValidator, updateResourceValidator } = require('../validators/resource.validator');

// All routes require authentication
router.use(authenticate);

// Public (authenticated) routes
router.get('/', resourceController.getAll);
router.get('/:id', resourceController.getById);
router.get('/:id/availability', resourceController.getAvailability);

// Admin-only routes
router.post('/', authorize('admin'), createResourceValidator, validate, resourceController.create);
router.put('/:id', authorize('admin'), updateResourceValidator, validate, resourceController.update);
router.patch('/:id/toggle', authorize('admin'), resourceController.toggleActive);

module.exports = router;
