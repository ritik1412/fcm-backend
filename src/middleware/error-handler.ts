import { Request, Response, NextFunction } from 'express';
import { AppError } from '../lib/errors';
import logger from '../lib/logger';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    logger.warn(err.message, {
      requestId: req.requestId,
      code: err.code,
      statusCode: err.statusCode,
    });

    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code,
      requestId: req.requestId,
    });
    return;
  }

  logger.error(err.message, {
    requestId: req.requestId,
    stack: err.stack,
  });

  res.status(500).json({
    success: false,
    error: 'Internal server error',
    requestId: req.requestId,
  });
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({
    success: false,
    error: 'Not found',
  });
}
