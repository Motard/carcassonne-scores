export interface Player {
  id: number;
  name: string;
  created_at: string;
}

export interface GameResult {
  id: number;
  game_id: number;
  player_id: number;
  player_name: string;
  points: number;
}

export interface Game {
  id: number;
  date: string;
  created_at: string;
  results: GameResult[];
}

export interface PlayerStats {
  id: number;
  player_name: string;
  games_played: number;
  victories: number;
  draws: number;
  total_points: number;
  best_score: number;
  best_score_date: string;
  worst_score: number;
  worst_score_date: string;
  avg_points: number;
}
