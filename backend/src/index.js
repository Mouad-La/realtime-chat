import { Server } from 'socket.io';
import { buildApp } from './app.js';
import { initSocket } from './app.js';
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
  const app = await buildApp();

  // Attach Socket.IO to Fastify's underlying Node.js HTTP server
  // This lets both HTTP and WebSocket run on the same port
  const io = new Server(app.server, {
    cors: {
      origin: config.env === 'production' ? process.env.FRONTEND_URL : '*',
      methods: ['GET', 'POST'],
    },
    // How long to wait before considering a client disconnected
    pingTimeout: 60000,
    pingInterval: 25000,
  });


  //Initialize all socket event handlers
  initSocket(io);
  
  process.on('SIGTERM', () => shutdown(app, 'SIGTERM'));
  process.on('SIGINT', () => shutdown(app, 'SIGINT'));

  try {
    await app.listen({ port: config.port, host: config.host });
    app.log.info(`Environment: ${config.env}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
})();