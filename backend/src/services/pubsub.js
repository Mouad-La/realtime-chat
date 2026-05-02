import { publisher, subscriber } from '../config/redis.js';

const CHANNEL = 'chat:messages';

// Initialize subscriber — call once on startup
export function initPubSub(onMessage) {
  // Subscribe to the shared channel
  subscriber.subscribe(CHANNEL, (err, count) => {
    if (err) {
      console.error('Failed to subscribe to Redis channel:', err.message);
      return;
    }
    console.log(`Subscribed to ${count} Redis channel(s): ${CHANNEL}`);
  });

  // When a message arrives on the channel, call the handler
  subscriber.on('message', (channel, rawMessage) => {
    if (channel !== CHANNEL) return;

    try {
      const message = JSON.parse(rawMessage);
      onMessage(message);
    } catch (err) {
      console.error('Failed to parse Redis message:', err.message);
    }
  });
}

// Publish a message to the shared channel
export async function publishMessage(message) {
  try {
    const serialized = JSON.stringify(message);
    await publisher.publish(CHANNEL, serialized);
  } catch (err) {
    console.error('Failed to publish to Redis:', err.message);
    throw err;
  }
}