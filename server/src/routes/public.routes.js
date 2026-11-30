// Open to everyone: submit requests, read the gallery and availability.
import { Router } from 'express';
import * as submissions from '../controllers/submissions.controller.js';
import * as pub from '../controllers/public.controller.js';
import { validate } from '../middleware/validate.js';
import { optionalAuth } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { commissionSchema } from '../validators/commission.schema.js';
import { bookingSchema } from '../validators/booking.schema.js';

const r = Router();
const submitLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 15, message: 'Too many requests from this device. Please try again later or message Billy on WhatsApp.' });

r.post('/commissions', submitLimit, uploadImages('references', 6), validate(commissionSchema), optionalAuth, submissions.submitCommission);
r.post('/bookings', submitLimit, validate(bookingSchema), optionalAuth, submissions.submitBooking);
r.get('/gallery', pub.gallery);
r.get('/availability', pub.unavailable);

export default r;
