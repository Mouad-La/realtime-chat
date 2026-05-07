import { Registry, collectDefaultMetrics, Counter, Gauge, Histogram } from 'prom-client';

// Create a custom registry — keeps our metrics separate from defaults
export const register = new Registry();

// Collect default Node.js metrics automatically:
// - process_cpu_seconds_total
// - process_resident_memory_bytes
// - nodejs_heap_size_total_bytes
// - nodejs_eventloop_lag_seconds
// - and many more
collectDefaultMetrics({ register });

// ── Custom Metrics ──────────────────────────────────────────────

// Total HTTP requests (counter — never decreases)
export const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

// HTTP request duration (histogram — tracks distribution)
export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  // Buckets: we care about requests under 1s
  buckets: [0.01, 0.05, 0.1, 0.2, 0.5, 1, 2, 5],
  registers: [register],
});

// Active WebSocket connections (gauge — goes up and down)
export const wsConnectionsActive = new Gauge({
  name: 'ws_connections_active',
  help: 'Number of active WebSocket connections',
  registers: [register],
});

// Total messages sent (counter)
export const messagesTotal = new Counter({
  name: 'chat_messages_total',
  help: 'Total number of chat messages sent',
  registers: [register],
});

// Message processing duration (histogram)
export const messageDuration = new Histogram({
  name: 'chat_message_duration_seconds',
  help: 'Time to process and broadcast a chat message',
  buckets: [0.01, 0.05, 0.1, 0.5, 1],
  registers: [register],
});