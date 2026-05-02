import { Server } from 'socket.io';
import { buildApp } from './app.js';
import { initSocket } from './services/socket.js';
import { runMigrations } from './db/migrate.js';
import config from './config/index.js';

async function shutdown(app, signal) {
  app.log.info(`Received ${signal}. Shutting down gracefully...`);
  try {
    await app.close();
    app.log.info('Server closed. Goodbye.');
    process.exit(0);
  } catch (err) {
    app.log.error('Error during shutdown:', err);
    process.exit(1);
  }
}

(async () => {
  // 1. Run DB migrations before accepting any traffic
  // If migrations fail, we want to know immediately — fail fast
  console.log('Running database migrations...');
  await runMigrations();
  console.log('Migrations complete');

  // 2. Build the Fastify app
  const app = await buildApp();

  // 3. Attach Socket.IO
  const io = new Server(app.server, {
    cors: {
      origin: config.env === 'production' ? process.env.FRONTEND_URL : '*',
      methods: ['GET', 'POST'],
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  initSocket(io);

  // 4. Graceful shutdown
  process.on('SIGTERM', () => shutdown(app, 'SIGTERM'));
  process.on('SIGINT',  () => shutdown(app, 'SIGINT'));

  // 5. Start listening
  try {
    await app.listen({ port: config.port, host: config.host });
    app.log.info(`HTTP + WebSocket server on port ${config.port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
})();