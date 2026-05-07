import { httpRequestsTotal, httpRequestDuration } from '../services/metrics.js';

export async function metricsMiddleware(app) {
  // Hook runs before every request
  app.addHook('onRequest', async (request, reply) => {
    request.startTime = Date.now();
  });

  // Hook runs after every response
  app.addHook('onResponse', async (request, reply) => {
    const duration = (Date.now() - request.startTime) / 1000;

    // Normalize route — use route pattern not actual URL
    // Without this, /api/v1/messages?page=1 and /api/v1/messages?page=2
    // would be tracked as different routes
    const route = request.routeOptions?.url || request.url || 'unknown';

    const labels = {
      method: request.method,
      route,
      status_code: reply.statusCode,
    };

    httpRequestsTotal.inc(labels);
    httpRequestDuration.observe(labels, duration);
  });
}