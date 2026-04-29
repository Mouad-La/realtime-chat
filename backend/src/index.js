import { buildApp } from './app.js';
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