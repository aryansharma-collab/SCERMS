const { body, param, query } = require('express-validator');

const createResourceValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Resource name is required')
    .isLength({ min: 2, max: 150 }).withMessage('Name must be 2-150 characters'),
  body('type')
    .notEmpty().withMessage('Resource type is required')
    .isIn(['hall', 'lab', 'projector', 'equipment', 'other']).withMessage('Invalid resource type'),
  body('capacity')
    .optional()
    .isInt({ min: 0 }).withMessage('Capacity must be a non-negative integer'),
];

const updateResourceValidator = [
  param('id').isInt().withMessage('Invalid resource ID'),
  ...createResourceValidator,
];

module.exports = { createResourceValidator, updateResourceValidator };
