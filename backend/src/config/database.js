import pg from 'pg';
import 'dotenv/config';

const {Pool} = pg;

// Pool = a set of reusable DB connections
// Instead of opening/closing a connection per query (slow),
// we keep a pool of connections ready to use
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 20, // Maximum connections in pool
    idleTimeoutMillis: 30000, // Close idle connections after 30s
    connectionTimeoutMillis: 2000, // Fail fast if can't connect in 2s
});

// Test connection on startup
pool.on('connect', () => {
    console.log('New DB connection established');
});

pool.on('error', (err) => {
    console.error('Unexpected DB error:', err);
    process.exit(1); // Fail fast - DB errors are fatal
});

// Helper: run a query with automatic connection management
export async function query(text, params) {
    const start = Date.now();
    try {
        const result = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log(`Query executed in ${duration}ms: ${text.substring(0, 60)}`);
        return result;
    } catch (err) {
        console.error('Query error:', {text, error: err.message});
        throw err;
    }
}

// Helper: get a client for transactions
export async function getClient() {
    return pool.connect();
}

export default pool;