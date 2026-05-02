import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import {Server} from 'socket.io';
import config from './config/index.js';
import messagesRoutes from './routes/messages.js';
import {initSocket} from './services/socket.js';  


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
    origin: config.env === 'production' ? process.env.FRONTEND_URL : true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  await app.register(healthRoutes, { prefix: '/health' });
  await app.register(apiRoutes, { prefix: '/api/v1' });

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

async function apiRoutes(app) {
  app.get('/ping', async (request, reply) => {
    return { message: 'pong', version: '1.0.0' };
  });

  await app.register(messagesRoutes);
}

// Socket.IO is attached in index.js after server starts
// We export initSocket for use there
export {initSocket}