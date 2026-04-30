// In-memory store — will be replaced by PostgreSQL in Phase 2
// This is intentional: get the logic right first, then add persistence
const messages = [];

export default async function messagesRoutes(app) {

    // GET /api/v1/messages - fetch all messages
    app.get('/messages', async (request, reply) => {
        return {
            data: messages,
            count: messages.length,
        };
    });

    // POST /api/v1/messages - send a new message
    app.post('/messages', {
        schema: {
            body: {
                type: 'object',
                required: ['sender', 'text'],
                properties: {
                    sender: {type: 'string', minLength: 1, maxLength: 50},
                    text: {type: 'string', minLength: 1, maxLength: 2000},
                },
            },
        },
    }, async (request, reply) => {
        const {sender, text} = request.body;

        const message = {
            id: crypto.randomUUID(),
            sender: sender.trim(),
            text: text.trim(),
            timestamp: new Date().toISOString(),
        };

        messages.push(message);

        app.log.info(`New message from "${sender}": ${text.substring(0, 50)}`);

        return reply.code(201).send({data: message});
    });
}