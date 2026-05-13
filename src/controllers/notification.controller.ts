import { Request, Response } from 'express';
import { sendNotification, NotificationPayload } from '../services/fcm.service';
import logger from '../lib/logger';

export async function sendNotificationHandler(req: Request, res: Response) {
  const body = req.body as { token: string; title: string; body: string; linkToOpenPage?: string };

  const payload: NotificationPayload = {
    token: body.token.trim(),
    title: body.title.trim(),
    body: body.body.trim(),
    linkToOpenPage: body.linkToOpenPage?.trim() || undefined,
  };

  const messageId = await sendNotification(payload);

  logger.info('Notification request completed', {
    requestId: req.requestId,
    messageId,
  });

  res.json({
    success: true,
    data: { messageId },
  });
}

export async function healthHandler(_req: Request, res: Response) {
  res.json({ status: 'ok' });
}
