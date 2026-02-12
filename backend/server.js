const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { pool, initDB } = require('./db');
const { sendGameInvite } = require('./emailService');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Helper function to calculate points based on previous games
const calculatePoints = async (playerId, isWinner) => {
  if (!isWinner) return 0;

  const result = await pool.query(`
    SELECT g.scheduled_date, gp.player_id
    FROM games g
    JOIN game_players gp ON g.id = gp.game_id
    WHERE g.status = 'completed'
    AND gp.player_id = $1
    ORDER BY g.scheduled_date DESC
    LIMIT 5
  `, [playerId]);

  // Check if player missed recent games (less than 3 in last 5)
  if (result.rows.length < 3) {
    return 2; // Bonus point for returning after absence
  }
  return 1; // Standard point
};

// ===== PLAYER ROUTES =====

// Get all players
app.get('/api/players', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM players ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create player
app.post('/api/players', async (req, res) => {
  const { name, email, avatar_url } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO players (name, email, avatar_url) VALUES ($1, $2, $3) RETURNING *',
      [name, email, avatar_url]
    );
    io.emit('player_created', result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update player
app.put('/api/players/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, avatar_url } = req.body;
  try {
    const result = await pool.query(
      'UPDATE players SET name = $1, email = $2, avatar_url = $3 WHERE id = $4 RETURNING *',
      [name, email, avatar_url, id]
    );
    io.emit('player_updated', result.rows[0]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete player
app.delete('/api/players/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM players WHERE id = $1', [id]);
    io.emit('player_deleted', { id });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get player stats and history
app.get('/api/players/:id/stats', async (req, res) => {
  const { id } = req.params;
  try {
    // Get total points and game history
    const statsResult = await pool.query(`
      SELECT 
        p.id,
        p.name,
        p.avatar_url,
        COALESCE(SUM(gp.points_earned), 0) as total_points,
        COUNT(DISTINCT gp.game_id) as games_played,
        COUNT(DISTINCT CASE WHEN gp.points_earned > 0 THEN gp.game_id END) as games_won
      FROM players p
      LEFT JOIN game_players gp ON p.id = gp.player_id
      LEFT JOIN games g ON gp.game_id = g.id AND g.status = 'completed'
      WHERE p.id = $1
      GROUP BY p.id, p.name, p.avatar_url
    `, [id]);

    // Get game history with details
    const historyResult = await pool.query(`
      SELECT 
        g.id,
        g.scheduled_date,
        g.location,
        g.team_a_score,
        g.team_b_score,
        gp.team,
        gp.points_earned,
        CASE 
          WHEN gp.team = 'A' AND g.team_a_score > g.team_b_score THEN true
          WHEN gp.team = 'B' AND g.team_b_score > g.team_a_score THEN true
          ELSE false
        END as won
      FROM game_players gp
      JOIN games g ON gp.game_id = g.id
      WHERE gp.player_id = $1 AND g.status = 'completed'
      ORDER BY g.scheduled_date DESC
    `, [id]);

    res.json({
      ...statsResult.rows[0],
      history: historyResult.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== GAME ROUTES =====

// Get all games
app.get('/api/games', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        g.*,
        json_agg(
          json_build_object(
            'player_id', p.id,
            'name', p.name,
            'avatar_url', p.avatar_url,
            'team', gp.team,
            'points_earned', gp.points_earned
          )
        ) as players
      FROM games g
      LEFT JOIN game_players gp ON g.id = gp.game_id
      LEFT JOIN players p ON gp.player_id = p.id
      GROUP BY g.id
      ORDER BY g.scheduled_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create game
app.post('/api/games', async (req, res) => {
  const { scheduled_date, location, players } = req.body;
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // Create game
    const gameResult = await client.query(
      'INSERT INTO games (scheduled_date, location) VALUES ($1, $2) RETURNING *',
      [scheduled_date, location]
    );
    const game = gameResult.rows[0];
    
    // Add players to game
    for (const player of players) {
      await client.query(
        'INSERT INTO game_players (game_id, player_id, team) VALUES ($1, $2, $3)',
        [game.id, player.player_id, player.team]
      );
    }
    
    await client.query('COMMIT');
    
    // Get full game data with players
    const fullGameResult = await pool.query(`
      SELECT 
        g.*,
        json_agg(
          json_build_object(
            'player_id', p.id,
            'name', p.name,
            'email', p.email,
            'avatar_url', p.avatar_url,
            'team', gp.team
          )
        ) as players
      FROM games g
      LEFT JOIN game_players gp ON g.id = gp.game_id
      LEFT JOIN players p ON gp.player_id = p.id
      WHERE g.id = $1
      GROUP BY g.id
    `, [game.id]);
    
    const fullGame = fullGameResult.rows[0];
    
    // Send email invites (async, don't wait)
    if (fullGame.players && fullGame.players.length > 0) {
      sendGameInvite(fullGame, fullGame.players).catch(console.error);
    }
    
    io.emit('game_created', fullGame);
    res.status(201).json(fullGame);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Update game result
app.put('/api/games/:id/result', async (req, res) => {
  const { id } = req.params;
  const { team_a_score, team_b_score } = req.body;
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // Update game scores and status
    await client.query(
      'UPDATE games SET team_a_score = $1, team_b_score = $2, status = $3, updated_at = NOW() WHERE id = $4',
      [team_a_score, team_b_score, 'completed', id]
    );
    
    // Determine winning team
    const winningTeam = team_a_score > team_b_score ? 'A' : 'B';
    
    // Get all players in this game
    const playersResult = await client.query(
      'SELECT player_id, team FROM game_players WHERE game_id = $1',
      [id]
    );
    
    // Calculate and assign points
    for (const player of playersResult.rows) {
      const isWinner = player.team === winningTeam;
      const points = await calculatePoints(player.player_id, isWinner);
      
      await client.query(
        'UPDATE game_players SET points_earned = $1 WHERE game_id = $2 AND player_id = $3',
        [points, id, player.player_id]
      );
    }
    
    await client.query('COMMIT');
    
    // Get updated game data
    const gameResult = await pool.query(`
      SELECT 
        g.*,
        json_agg(
          json_build_object(
            'player_id', p.id,
            'name', p.name,
            'avatar_url', p.avatar_url,
            'team', gp.team,
            'points_earned', gp.points_earned
          )
        ) as players
      FROM games g
      LEFT JOIN game_players gp ON g.id = gp.game_id
      LEFT JOIN players p ON gp.player_id = p.id
      WHERE g.id = $1
      GROUP BY g.id
    `, [id]);
    
    io.emit('game_updated', gameResult.rows[0]);
    res.json(gameResult.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Update game details
app.put('/api/games/:id', async (req, res) => {
  const { id } = req.params;
  const { scheduled_date, location } = req.body;
  try {
    const result = await pool.query(
      'UPDATE games SET scheduled_date = $1, location = $2, updated_at = NOW() WHERE id = $3 RETURNING *',
      [scheduled_date, location, id]
    );
    io.emit('game_updated', result.rows[0]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete game
app.delete('/api/games/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM games WHERE id = $1', [id]);
    io.emit('game_deleted', { id });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get leaderboard
app.get('/api/leaderboard', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id,
        p.name,
        p.avatar_url,
        COALESCE(SUM(gp.points_earned), 0) as total_points,
        COUNT(DISTINCT gp.game_id) as games_played,
        COUNT(DISTINCT CASE WHEN gp.points_earned > 0 THEN gp.game_id END) as games_won
      FROM players p
      LEFT JOIN game_players gp ON p.id = gp.player_id
      LEFT JOIN games g ON gp.game_id = g.id AND g.status = 'completed'
      GROUP BY p.id, p.name, p.avatar_url
      ORDER BY total_points DESC, games_won DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize database and start server
const PORT = process.env.PORT || 5000;

initDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
