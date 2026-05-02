import { messagesDb } from './messagesDb.js';

export function initSocket(io) {

  io.on('connection', async (socket) => {
    const clientId = socket.id;
    console.log(`Client connected: ${clientId}`);

    // 1. Send message history from DB (not memory anymore)
    try {
      const history = await messagesDb.getRecent(100);
      socket.emit('history', history);
    } catch (err) {
      console.error('Failed to fetch history:', err.message);
      socket.emit('history', []); // Fail gracefully
    }

    // 2. Notify others that someone joined
    socket.broadcast.emit('system', {
      text: 'A user joined the chat',
      timestamp: new Date().toISOString(),
    });

    // 3. Handle incoming messages
    socket.on('message', async (payload) => {
      // Validate
      if (!payload?.sender || !payload?.text) {
        socket.emit('error', { message: 'Invalid message payload' });
        return;
      }

      const text = String(payload.text).trim();
      const sender = String(payload.sender).trim().substring(0, 50);

      if (!text || text.length > 2000) {
        socket.emit('error', { message: 'Invalid message text' });
        return;
      }

      try {
        // Save to DB — this is now the source of truth
        const message = await messagesDb.save({ sender, text });

        // Broadcast the DB-confirmed message to all clients
        // Using DB record ensures id and timestamp are authoritative
        io.emit('message', message);

        console.log(`[${message.timestamp}] ${sender}: ${text.substring(0, 50)}`);
      } catch (err) {
        console.error('Failed to save message:', err.message);
        socket.emit('error', { message: 'Failed to save message' });
      }
    });

    // 4. Handle disconnect
    socket.on('disconnect', (reason) => {
      console.log(`Client disconnected: ${clientId} (${reason})`);
      socket.broadcast.emit('system', {
        text: 'A user left the chat',
        timestamp: new Date().toISOString(),
      });
    });

    // 5. Typing indicator (no DB needed — ephemeral)
    socket.on('typing', (payload) => {
      socket.broadcast.emit('typing', {
        sender: String(payload?.sender || 'Someone').substring(0, 50),
      });
    });
  });
}