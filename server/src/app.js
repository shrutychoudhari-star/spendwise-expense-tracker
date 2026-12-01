const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const env = require('./config/env');
const { checkDbHealth } = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimit');
const { csrfProtection, issueCsrfToken } = require('./middleware/csrf');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const apiV1Routes = require('./routes');

function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
        },
      },
    })
  );

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    })
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan('combined'));
  }

  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());

  app.get('/health', async (_req, res) => {
    try {
      const dbOk = await checkDbHealth();
      return res.json({
        success: true,
        data: { status: dbOk ? 'ok' : 'degraded', db: dbOk },
      });
    } catch {
      return res.status(503).json({
        success: false,
        error: { code: 'DB_UNAVAILABLE', message: 'Database health check failed.' },
      });
    }
  });

  app.get('/api/v1/auth/csrf', (req, res) => {
    const csrfToken = issueCsrfToken(req, res);
    res.json({ success: true, data: { csrfToken } });
  });

  app.use('/api/v1', apiLimiter, csrfProtection, apiV1Routes);

  const clientDir = path.resolve(__dirname, '../../client');
  app.use(express.static(clientDir));

  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
