const { body, param } = require('express-validator');

const createEventValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Event title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 }).withMessage('Description must not exceed 5000 characters'),
  body('start_dt')
    .notEmpty().withMessage('Start date/time is required')
    .isISO8601().withMessage('Invalid start date format'),
  body('end_dt')
    .notEmpty().withMessage('End date/time is required')
    .isISO8601().withMessage('Invalid end date format'),
  body('resources')
    .optional()
    .isArray().withMessage('Resources must be an array'),
  body('resources.*.resource_id')
    .optional()
    .isInt({ min: 1 }).withMessage('Invalid resource ID'),
];

const updateEventValidator = [
  param('id').isInt().withMessage('Invalid event ID'),
  ...createEventValidator,
];

const approveRejectValidator = [
  param('id').isInt().withMessage('Invalid event ID'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Comment must not exceed 1000 characters'),
];

module.exports = { createEventValidator, updateEventValidator, approveRejectValidator };
