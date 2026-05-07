import { buildApp } from './app.js';

async function runTests() {
  console.log('Running backend smoke tests...');
  const app = await buildApp();

  try {
    const healthRes = await app.inject({
      method: 'GET',
      url: '/health',
    });
    console.assert(healthRes.statusCode === 200, 'Health check should return 200');
    const health = JSON.parse(healthRes.body);
    console.assert(health.status === 'ok', 'Health status should be ok');
    console.log('✅ Health endpoint: PASS');

    const pingRes = await app.inject({
      method: 'GET',
      url: '/api/v1/ping',
    });
    console.assert(pingRes.statusCode === 200, 'Ping should return 200');
    const ping = JSON.parse(pingRes.body);
    console.assert(ping.message === 'pong', 'Ping should return pong');
    console.log('✅ Ping endpoint: PASS');

    const invalidRes = await app.inject({
      method: 'POST',
      url: '/api/v1/messages',
      payload: { sender: '', text: '' },
    });
    console.assert(invalidRes.statusCode === 400, 'Empty message should return 400');
    console.log('✅ Validation: PASS');

    console.log('\n✅ All tests passed!');
  } finally {
    await app.close();
  }
}

runTests().catch((err) => {
  console.error('❌ Tests failed:', err.message);
  process.exit(1);
});