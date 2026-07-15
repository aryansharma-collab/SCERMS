const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createBookingValidator } = require('../validators/booking.validator');

router.use(authenticate);

router.post('/', createBookingValidator, validate, bookingController.create);
router.get('/event/:eventId', bookingController.getByEvent);
router.get('/resource/:resourceId', bookingController.getByResource);
router.delete('/:id', bookingController.cancel);

module.exports = router;
