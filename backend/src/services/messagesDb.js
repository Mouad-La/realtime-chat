import { query } from '../config/database.js';

export const messagesDb = {

  // Save a new message to the database
  async save({ sender, text }) {
    const result = await query(
      `INSERT INTO messages (sender, text)
       VALUES ($1, $2)
       RETURNING id, sender, text, created_at AS timestamp`,
      [sender, text]
    );
    return result.rows[0];
  },

  // Get the most recent N messages (for history on connect)
  async getRecent(limit = 100) {
    const result = await query(
      `SELECT id, sender, text, created_at AS timestamp
       FROM messages
       ORDER BY created_at DESC
       LIMIT $1`,
      [limit]
    );
    // Reverse so oldest is first (chronological order)
    return result.rows.reverse();
  },

  // Get total message count (useful for monitoring later)
  async count() {
    const result = await query('SELECT COUNT(*) FROM messages');
    return parseInt(result.rows[0].count, 10);
  },
};