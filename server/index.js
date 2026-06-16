import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = process.env.DB_PATH ?? path.join(__dirname, '../data/carcassonne.db');
const db = new Database(DB_PATH);

db.prepare(
  `
  CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`
).run();

db.prepare(
  `
  CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`
).run();

db.prepare(
  `
  CREATE TABLE IF NOT EXISTS game_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id INTEGER NOT NULL,
    player_id INTEGER NOT NULL,
    points INTEGER NOT NULL,
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id)
  )
`
).run();

// Players
app.get('/api/players', (req, res) => {
  const players = db.prepare('SELECT * FROM players ORDER BY name').all();
  res.json(players);
});

app.post('/api/players', (req, res) => {
  const { name } = req.body;
  if (!name?.trim())
    return res.status(400).json({ error: 'Nome é obrigatório' });

  try {
    const { lastInsertRowid: id } = db
      .prepare('INSERT INTO players (name) VALUES (?)')
      .run(name.trim());
    res.status(201).json({ id, name: name.trim() });
  } catch (e) {
    if (e.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Jogador já existe' });
    }
    throw e;
  }
});

app.delete('/api/players/:id', (req, res) => {
  db.prepare('DELETE FROM players WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

// Games
app.get('/api/games', (req, res) => {
  const games = db
    .prepare('SELECT * FROM games ORDER BY date DESC, created_at DESC')
    .all();
  const getResults = db.prepare(`
    SELECT gr.id, gr.points, p.id as player_id, p.name as player_name
    FROM game_results gr
    JOIN players p ON p.id = gr.player_id
    WHERE gr.game_id = ?
    ORDER BY gr.points DESC
  `);

  res.json(
    games.map((game) => ({ ...game, results: getResults.all(game.id) }))
  );
});

app.post('/api/games', (req, res) => {
  const { date, results } = req.body;
  if (!date || !results?.length) {
    return res
      .status(400)
      .json({ error: 'Data e pelo menos um resultado são obrigatórios' });
  }

  const insertGame = db.prepare('INSERT INTO games (date) VALUES (?)');
  const insertResult = db.prepare(
    'INSERT INTO game_results (game_id, player_id, points) VALUES (?, ?, ?)'
  );

  const run = db.transaction(() => {
    const { lastInsertRowid: gameId } = insertGame.run(date);
    for (const { player_id, points } of results) {
      insertResult.run(gameId, player_id, points);
    }
    return gameId;
  });

  const gameId = run();
  res.status(201).json({ id: gameId });
});

app.delete('/api/games/:id', (req, res) => {
  db.prepare('DELETE FROM games WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

// Leaderboard
app.get('/api/leaderboard', (req, res) => {
  const stats = db
    .prepare(
      `
      SELECT
        p.id,
        p.name as player_name,
        COUNT(*) as games_played,
        SUM(gr.points) as total_points,
        MAX(gr.points) as best_score,
        MIN(gr.points) as worst_score,
        ROUND(AVG(gr.points), 1) as avg_points,
        SUM(CASE WHEN gr.points = (SELECT MAX(gr3.points) FROM game_results gr3 WHERE gr3.game_id = gr.game_id)
                      AND 1 = (SELECT COUNT(*) FROM game_results gr4 WHERE gr4.game_id = gr.game_id AND gr4.points = gr.points)
                 THEN 1 ELSE 0 END) as victories,
        SUM(CASE WHEN gr.points = (SELECT MAX(gr3.points) FROM game_results gr3 WHERE gr3.game_id = gr.game_id)
                      AND 1 < (SELECT COUNT(*) FROM game_results gr4 WHERE gr4.game_id = gr.game_id AND gr4.points = gr.points)
                 THEN 1 ELSE 0 END) as draws,
        (SELECT g.date FROM game_results gr2 JOIN games g ON g.id = gr2.game_id WHERE gr2.player_id = p.id ORDER BY gr2.points DESC LIMIT 1) as best_score_date,
        (SELECT g.date FROM game_results gr2 JOIN games g ON g.id = gr2.game_id WHERE gr2.player_id = p.id ORDER BY gr2.points ASC LIMIT 1) as worst_score_date
      FROM game_results gr
      JOIN players p ON p.id = gr.player_id
      GROUP BY p.id
      ORDER BY victories DESC, total_points DESC
    `
    )
    .all();
  res.json(stats);
});

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
