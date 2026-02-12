const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Initialize database tables
const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS players (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE,
        avatar_url TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS games (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        scheduled_date TIMESTAMP NOT NULL,
        location VARCHAR(255),
        status VARCHAR(20) DEFAULT 'scheduled',
        team_a_score INTEGER,
        team_b_score INTEGER,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS game_players (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        game_id UUID REFERENCES games(id) ON DELETE CASCADE,
        player_id UUID REFERENCES players(id) ON DELETE CASCADE,
        team VARCHAR(1) CHECK (team IN ('A', 'B')),
        points_earned INTEGER DEFAULT 0,
        UNIQUE(game_id, player_id)
      );

      CREATE INDEX IF NOT EXISTS idx_games_date ON games(scheduled_date);
      CREATE INDEX IF NOT EXISTS idx_game_players_game ON game_players(game_id);
      CREATE INDEX IF NOT EXISTS idx_game_players_player ON game_players(player_id);
    `);
    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Database initialization error:', err);
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
