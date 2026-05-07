import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import config from './config/index.js';
import messagesRoutes from './routes/messages.js';
import { register } from './services/metrics.js';
import { metricsMiddleware } from './middleware/metricsMiddleware.js';

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: config.env === 'production' ? 'info' : 'debug',
      transport:
        config.env !== 'production'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'HH:MM:ss',
                ignore: 'pid,hostname',
              },
            }
          : undefined,
    },
  });

  await app.register(helmet, { contentSecurityPolicy: false });

  await app.register(cors, {
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // Register metrics middleware
  await metricsMiddleware(app);

  // Routes
  await app.register(healthRoutes,  { prefix: '/health'  });
  await app.register(metricsRoutes, { prefix: '/metrics' });
  await app.register(apiRoutes,     { prefix: '/api/v1'  });

  return app;
}

async function healthRoutes(app) {
  app.get('/', async (request, reply) => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      environment: config.env,
    };
  });
}

// Prometheus metrics endpoint
// Prometheus scrapes this URL every 15 seconds
async function metricsRoutes(app) {
  app.get('/', async (request, reply) => {
    reply.header('Content-Type', register.contentType);
    return register.metrics();
  });
}

async function apiRoutes(app) {
  app.get('/ping', async (request, reply) => {
    return { message: 'pong', version: '1.0.0' };
  });

  await app.register(messagesRoutes);
}