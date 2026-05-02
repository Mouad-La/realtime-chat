import { messagesDb } from './messagesDb.js';
import { initPubSub, publishMessage } from './pubsub.js';

export function initSocket(io) {

  // Set up Redis subscriber
  // When ANY instance publishes a message, this fires on ALL instances
  // Each instance then broadcasts to its own locally connected clients
  initPubSub((message) => {
    io.emit('message', message);
  });

  io.on('connection', async (socket) => {
    const clientId = socket.id;
    console.log(`Client connected: ${clientId}`);

    // 1. Send history from DB
    try {
      const history = await messagesDb.getRecent(100);
      socket.emit('history', history);
    } catch (err) {
      console.error('Failed to fetch history:', err.message);
      socket.emit('history', []);
    }

    // 2. Notify others
    socket.broadcast.emit('system', {
      text: 'A user joined the chat',
      timestamp: new Date().toISOString(),
    });

    // 3. Handle incoming messages
    socket.on('message', async (payload) => {
      if (!payload?.sender || !payload?.text) {
        socket.emit('error', { message: 'Invalid message payload' });
        return;
      }

      const text   = String(payload.text).trim();
      const sender = String(payload.sender).trim().substring(0, 50);

      if (!text || text.length > 2000) {
        socket.emit('error', { message: 'Invalid message text' });
        return;
      }

      try {
        // Step 1: Persist to PostgreSQL
        const message = await messagesDb.save({ sender, text });

        // Step 2: Publish to Redis
        // ALL instances (including this one) will receive this
        // and broadcast to their local clients
        await publishMessage(message);

        console.log(`Published message from ${sender} to Redis`);
      } catch (err) {
        console.error('Failed to process message:', err.message);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // 4. Disconnect
    socket.on('disconnect', (reason) => {
      console.log(`Client disconnected: ${clientId} (${reason})`);
      socket.broadcast.emit('system', {
        text: 'A user left the chat',
        timestamp: new Date().toISOString(),
      });
    });

    // 5. Typing (ephemeral — no DB, no Redis needed)
    socket.on('typing', (payload) => {
      socket.broadcast.emit('typing', {
        sender: String(payload?.sender || 'Someone').substring(0, 50),
      });
    });
  });
}