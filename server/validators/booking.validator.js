const { body, param } = require('express-validator');

const createBookingValidator = [
  body('event_id')
    .notEmpty().withMessage('Event ID is required')
    .isInt({ min: 1 }).withMessage('Invalid event ID'),
  body('resource_id')
    .notEmpty().withMessage('Resource ID is required')
    .isInt({ min: 1 }).withMessage('Invalid resource ID'),
  body('start_dt')
    .notEmpty().withMessage('Start date/time is required')
    .isISO8601().withMessage('Invalid start date format'),
  body('end_dt')
    .notEmpty().withMessage('End date/time is required')
    .isISO8601().withMessage('Invalid end date format'),
];

module.exports = { createBookingValidator };
