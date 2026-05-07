import { messagesDb } from '../services/messagesDb.js';
import { messagesTotal } from '../services/metrics.js';

export default async function messagesRoutes(app) {

  app.get('/messages', async (request, reply) => {
    const messages = await messagesDb.getRecent(100);
    return {
      data: messages,
      count: messages.length,
    };
  });

  app.post('/messages', {
    schema: {
      body: {
        type: 'object',
        required: ['sender', 'text'],
        properties: {
          sender: { type: 'string', minLength: 1, maxLength: 50 },
          text:   { type: 'string', minLength: 1, maxLength: 2000 },
        },
      },
    },
  }, async (request, reply) => {
    const { sender, text } = request.body;
    const message = await messagesDb.save({
      sender: sender.trim(),
      text: text.trim(),
    });

    // Track message via HTTP route too
    messagesTotal.inc();

    return reply.code(201).send({ data: message });
  });
}