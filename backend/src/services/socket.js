// In-memory store (same as HTTP route — we'll unify with DB in Phase 2 Step 3)
const messages = [];
const MAX_HISTORY = 100; // Send last 100 messages to new connections

export function initSocket(io) {

  io.on('connection', (socket) => {
    const clientId = socket.id;
    console.log(`Client connected: ${clientId}`);

    // 1. Send message history to the newly connected client
    socket.emit('history', messages.slice(-MAX_HISTORY));

    // 2. Notify everyone that someone joined
    socket.broadcast.emit('system', {
      text: `A user joined the chat`,
      timestamp: new Date().toISOString(),
    });

    // 3. Handle incoming messages
    socket.on('message', (payload) => {
      // Validate payload defensively
      if (!payload?.sender || !payload?.text) {
        socket.emit('error', { message: 'Invalid message payload' });
        return;
      }

      if (typeof payload.text !== 'string' || payload.text.trim().length === 0) {
        socket.emit('error', { message: 'Message text cannot be empty' });
        return;
      }

      if (payload.text.length > 2000) {
        socket.emit('error', { message: 'Message too long' });
        return;
      }

      const message = {
        id:        crypto.randomUUID(),
        sender:    String(payload.sender).trim().substring(0, 50),
        text:      payload.text.trim(),
        timestamp: new Date().toISOString(),
      };

      // Store in memory
      messages.push(message);

      // Keep memory bounded
      if (messages.length > MAX_HISTORY) {
        messages.shift(); // Remove oldest
      }

      // Broadcast to ALL clients (including sender)
      io.emit('message', message);

      console.log(`Message from ${message.sender}: ${message.text.substring(0, 50)}`);
    });

    // 4. Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log(`Client disconnected: ${clientId} (${reason})`);

      socket.broadcast.emit('system', {
        text: `A user left the chat`,
        timestamp: new Date().toISOString(),
      });
    });

    // 5. Handle typing indicator
    socket.on('typing', (payload) => {
      // Broadcast to everyone EXCEPT the sender
      socket.broadcast.emit('typing', {
        sender: String(payload?.sender || 'Someone').substring(0, 50),
      });
    });
  });
}