export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    public readonly code: string = 'INTERNAL_ERROR',
    public readonly isOperational: boolean = true
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, public readonly fields: string[] = []) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class FcmError extends AppError {
  constructor(
    message: string,
    public readonly fcmCode: string | null = null,
    statusCode: number = 500
  ) {
    super(message, statusCode, fcmCode || 'FCM_ERROR');
  }

  static fromFirebaseError(err: Error & { code?: string }): FcmError {
    const fcmCode = err.code || null;
    const { message, status } = mapFcmError(err);
    return new FcmError(message, fcmCode, status);
  }
}

const FCM_USER_MESSAGES: Record<string, string> = {
  'messaging/invalid-argument': 'Invalid FCM token — check the token and try again',
  'messaging/invalid-recipient': 'Invalid FCM token format',
  'messaging/registration-token-not-registered': 'Token is no longer valid — app was uninstalled or token refreshed',
  'messaging/message-rate-exceeded': 'Too many requests — wait a moment and try again',
  'messaging/authentication-error': 'Firebase authentication failed — check service account key',
  'messaging/server-error': 'FCM server error — try again later',
  'messaging/internal-error': 'FCM internal error — try again later',
  'messaging/third-party-auth-error': 'Invalid service account credentials',
  'messaging/sender-id-mismatch': 'Token does not match this Firebase project',
};

function mapFcmError(err: Error & { code?: string; message?: string }): { message: string; status: number } {
  if (err.code) {
    const userMessage = FCM_USER_MESSAGES[err.code];
    if (userMessage) {
      const status = err.code === 'messaging/registration-token-not-registered' ? 404
        : err.code === 'messaging/invalid-argument' || err.code === 'messaging/sender-id-mismatch' ? 400
        : 500;
      return { message: userMessage, status };
    }
  }

  const msg = err.message || '';
  if (msg.includes('ENOTFOUND') || msg.includes('ECONNREFUSED')) {
    return { message: 'Cannot reach FCM servers — check network', status: 502 };
  }

  return { message: msg || 'Unknown FCM error', status: 500 };
}
