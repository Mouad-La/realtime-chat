import Redis from 'ioredis';
import 'dotenv/config';

function createRedisClient(name) {
  const client = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      // Exponential backoff: 200ms, 400ms, 800ms, then give up
      if (times > 3) {
        console.error(`Redis (${name}): Max retries reached. Giving up.`);
        return null;
      }
      const delay = Math.min(times * 200, 2000);
      console.log(`Redis (${name}): Retrying in ${delay}ms...`);
      return delay;
    },
  });

  client.on('connect',   () => console.log(`Redis (${name}): connected`));
  client.on('error', (err) => console.error(`Redis (${name}): error`, err.message));
  client.on('close',     () => console.log(`Redis (${name}): connection closed`));

  return client;
}

// CRITICAL: Pub/Sub requires SEPARATE clients
// A Redis client in subscribe mode can ONLY receive messages
// It cannot publish or run other commands
// This is a Redis protocol constraint — not a library limitation
export const publisher  = createRedisClient('publisher');
export const subscriber = createRedisClient('subscriber');

export default { publisher, subscriber };
