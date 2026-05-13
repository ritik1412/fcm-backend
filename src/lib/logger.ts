import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'isoDateTime' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'fcm-backend' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, requestId, ...meta }) => {
          const rid = requestId ? ` [${requestId}]` : '';
          const extra = Object.keys(meta).length > 2 ? ` ${JSON.stringify(meta)}` : '';
          return `${timestamp} ${level}${rid}: ${message}${extra}`;
        })
      ),
    }),
  ],
});

export default logger;
