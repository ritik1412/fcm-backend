import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { requestIdMiddleware, requestLogger } from './middleware/request-id';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import routes from './routes';

const PROJECT_ROOT = path.resolve(__dirname, '..');

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
      },
    },
  }));
  app.use(cors());
  app.use(express.json({ limit: '16kb' }));
  app.use(requestIdMiddleware);
  app.use(requestLogger);

  app.use(express.static(path.join(PROJECT_ROOT, 'src', 'public')));

  app.use(routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
