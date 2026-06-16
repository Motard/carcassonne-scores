import { useState, useEffect } from 'react';
import { Accordion, Card, Table } from 'react-bootstrap';
import type { Game } from '../../types';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import { API_BASE } from '../../api';

interface YearPlayerStats {
  player_name: string;
  victories: number;
  draws: number;
  best_score: number;
  worst_score: number;
  total_points: number;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-PT', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

function groupByYear(games: Game[]): [string, Game[]][] {
  const map: Record<string, Game[]> = {};
  for (const game of games) {
    const year = game.date.substring(0, 4);
    if (!map[year]) map[year] = [];
    map[year].push(game);
  }
  return Object.entries(map).sort(([a], [b]) => Number(b) - Number(a));
}

function getYearStats(yearGames: Game[]): YearPlayerStats[] {
  const map: Record<string, YearPlayerStats> = {};
  for (const game of yearGames) {
    const maxPoints = Math.max(...game.results.map(r => r.points));
    const isDraw = game.results.filter(r => r.points === maxPoints).length > 1;
    for (const r of game.results) {
      if (!map[r.player_name]) {
        map[r.player_name] = {
          player_name: r.player_name,
          victories: r.points === maxPoints && !isDraw ? 1 : 0,
          draws: r.points === maxPoints && isDraw ? 1 : 0,
          best_score: r.points,
          worst_score: r.points,
          total_points: r.points,
        };
      } else {
        const s = map[r.player_name];
        if (r.points === maxPoints && !isDraw) s.victories += 1;
        if (r.points === maxPoints && isDraw) s.draws += 1;
        s.best_score = Math.max(s.best_score, r.points);
        s.worst_score = Math.min(s.worst_score, r.points);
        s.total_points += r.points;
      }
    }
  }
  return Object.values(map).sort((a, b) => b.victories - a.victories || b.total_points - a.total_points);
}

export default function HistoricoView() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/games`)
      .then((r) => r.json())
      .then((data) => {
        setGames(data);
        setLoading(false);
      });
  }, []);

  async function confirmDelete() {
    if (pendingDeleteId === null) return;
    await fetch(`${API_BASE}/api/games/${pendingDeleteId}`, { method: 'DELETE' });
    setGames((prev) => prev.filter((g) => g.id !== pendingDeleteId));
    setPendingDeleteId(null);
  }

  const yearGroups = groupByYear(games);
  const mostRecentYear = yearGroups[0]?.[0];

  return (
    <div className='d-flex justify-content-center py-5'>
      <div style={{ width: '100%', maxWidth: '600px' }}>
        <h5 className='fw-bold mb-4'>Histórico de Jogos</h5>

        {loading ? (
          <p className='text-muted'>A carregar...</p>
        ) : games.length === 0 ? (
          <p className='text-muted'>Ainda não há jogos registados.</p>
        ) : (
          <Accordion defaultActiveKey={mostRecentYear}>
            {yearGroups.map(([year, yearGames]) => {
              const yearStats = getYearStats(yearGames);
              return (
                <Accordion.Item key={year} eventKey={year}>
                  <Accordion.Header className='accordion-header-orange'>
                    <span className='fw-semibold me-2'>{year}</span>
                    <span className='text-muted small'>
                      {yearGames.length}{' '}
                      {yearGames.length === 1 ? 'jogo' : 'jogos'}
                    </span>
                  </Accordion.Header>
                  <Accordion.Body className='p-3'>
                    <Table size='sm' className='mb-4' hover responsive>
                      <thead className='table-light'>
                        <tr>
                          <th>Jogador</th>
                          <th className='text-end'>Vitórias</th>
                          <th className='text-end'>Empates</th>
                          <th className='text-end'>Total</th>
                          <th className='text-end'>Melhor</th>
                          <th className='text-end'>Pior</th>
                        </tr>
                      </thead>
                      <tbody>
                        {yearStats.map((s, i) => (
                          <tr key={s.player_name}>
                            <td className={i === 0 ? 'fw-semibold' : ''}>
                              {s.player_name}
                            </td>
                            <td className='text-end text-cc-orange fw-bold'>
                              {s.victories}
                            </td>
                            <td className='text-end'>{s.draws}</td>
                            <td className='text-end'>{s.total_points}</td>
                            <td className='text-end'>{s.best_score}</td>
                            <td className='text-end'>{s.worst_score}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>

                    {yearGames.map((game) => (
                      <Card key={game.id} className='mb-3'>
                        <Card.Header className='d-flex justify-content-between align-items-center bg-light'>
                          <span className='fw-semibold text-capitalize'>
                            {formatDate(game.date)}
                          </span>
                          <button
                            type='button'
                            className='btn btn-link text-cc-orange p-0 lh-1'
                            onClick={() => setPendingDeleteId(game.id)}
                            aria-label='Apagar jogo'
                          >
                            ×
                          </button>
                        </Card.Header>
                        <ul className='list-group list-group-flush'>
                          {game.results.map((r, i) => (
                            <li
                              key={r.id}
                              className='list-group-item d-flex justify-content-between align-items-center'
                            >
                              <span>{r.player_name}</span>
                              <span
                                className='badge text-white'
                                style={{
                                  backgroundColor:
                                    i === 0 ? '#fd7e14' : '#6c757d',
                                }}
                              >
                                {r.points} pts
                              </span>
                            </li>
                          ))}
                        </ul>
                      </Card>
                    ))}
                  </Accordion.Body>
                </Accordion.Item>
              );
            })}
          </Accordion>
        )}
      </div>

      <ConfirmModal
        show={pendingDeleteId !== null}
        title='Apagar Jogo'
        message='Tem a certeza que quer apagar este jogo? Esta acção não pode ser revertida.'
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
}
