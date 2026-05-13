import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { validate } from '../middleware/validate';
import { sendNotificationLimiter } from '../middleware/rate-limiter';
import { sendNotificationHandler, healthHandler } from '../controllers/notification.controller';

const router = Router();

const notificationRules = [
  { field: 'token', required: true, minLength: 20 },
  { field: 'title', required: true, minLength: 1 },
  { field: 'body', required: true, minLength: 1 },
];

router.post(
  '/api/send-notification',
  sendNotificationLimiter,
  validate(notificationRules),
  asyncHandler(sendNotificationHandler)
);

router.get('/health', asyncHandler(healthHandler));

export default router;
