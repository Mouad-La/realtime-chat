import { messagesDb } from './messagesDb.js';
import { initPubSub, publishMessage } from './pubsub.js';
import { wsConnectionsActive, messagesTotal, messageDuration } from './metrics.js';

export function initSocket(io) {
  initPubSub((message) => {
    io.emit('message', message);
  });

  io.on('connection', async (socket) => {
    const clientId = socket.id;

    // Track active connections
    wsConnectionsActive.inc();
    console.log(`Client connected: ${clientId}`);

    try {
      const history = await messagesDb.getRecent(100);
      socket.emit('history', history);
    } catch (err) {
      console.error('Failed to fetch history:', err.message);
      socket.emit('history', []);
    }

    socket.broadcast.emit('system', {
      text: 'A user joined the chat',
      timestamp: new Date().toISOString(),
    });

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

      // Track message processing time
      const end = messageDuration.startTimer();

      try {
        const message = await messagesDb.save({ sender, text });
        await publishMessage(message);

        // Increment message counter
        messagesTotal.inc();

        end(); // Record duration
        console.log(`[${message.timestamp}] ${sender}: ${text.substring(0, 50)}`);
      } catch (err) {
        end();
        console.error('Failed to process message:', err.message);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('disconnect', (reason) => {
      // Decrement active connections gauge
      wsConnectionsActive.dec();
      console.log(`Client disconnected: ${clientId} (${reason})`);
      socket.broadcast.emit('system', {
        text: 'A user left the chat',
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('typing', (payload) => {
      socket.broadcast.emit('typing', {
        sender: String(payload?.sender || 'Someone').substring(0, 50),
      });
    });
  });
}