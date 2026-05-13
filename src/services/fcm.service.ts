import admin from '../config/firebase';
import { FcmError } from '../lib/errors';
import logger from '../lib/logger';

export interface NotificationPayload {
  token: string;
  title: string;
  body: string;
  linkToOpenPage?: string;
}

const MIN_TOKEN_LENGTH = 20;

export async function sendNotification(payload: NotificationPayload): Promise<string> {
  const { token, title, body, linkToOpenPage } = payload;

  if (token.length < MIN_TOKEN_LENGTH) {
    throw new FcmError(
      `FCM token too short — expected at least ${MIN_TOKEN_LENGTH} characters`,
      'custom/invalid-token',
      400
    );
  }

  const data: Record<string, string> = {
    title,
    body,
  };
  if (linkToOpenPage) {
    data.linkToOpenPage = linkToOpenPage;
  }

  const message: admin.messaging.Message = {
    notification: { title, body },
    data,
    token,
  };

  try {
    const messageId = await admin.messaging().send(message);
    logger.info('Notification sent', { messageId });
    return messageId;
  } catch (err) {
    const fcmError = FcmError.fromFirebaseError(err as Error & { code?: string });
    logger.error('FCM send failed', {
      fcmCode: fcmError.fcmCode,
      message: fcmError.message,
    });
    throw fcmError;
  }
}
