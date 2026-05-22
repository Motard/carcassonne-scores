import { useState, useEffect } from 'react';
import { Card, Table } from 'react-bootstrap';
import type { PlayerStats } from '../../types';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function RankingView() {
  const [stats, setStats] = useState<PlayerStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((data) => {
        console.log(data);
        setStats(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className='d-flex justify-content-center py-5'>
      <Card style={{ width: '100%', maxWidth: '600px' }}>
        <Card.Header as='h5' className='bg-cc-orange text-white'>
          Ranking
        </Card.Header>
        <Card.Body className='p-0'>
          {loading ? (
            <p className='text-muted p-4 mb-0'>A carregar...</p>
          ) : stats.length === 0 ? (
            <p className='text-muted p-4 mb-0'>
              Ainda não há jogos registados.
            </p>
          ) : (
            <Table className='mb-0' hover responsive>
              <thead className='table-light'>
                <tr>
                  <th className='ps-3'>#</th>
                  <th>Jogador</th>
                  <th className='text-end'>Total</th>
                  <th className='text-end'>Jogos</th>
                  <th className='text-end'>Melhor</th>
                  <th className='text-end'>Pior</th>
                  <th className='text-end pe-3'>Média</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((s, index) => (
                  <tr key={s.id} className={index < 3 ? 'fw-semibold' : ''}>
                    <td className='ps-3'>{MEDALS[index] ?? index + 1}</td>
                    <td>{s.player_name}</td>
                    <td className='text-end text-cc-orange fw-bold'>
                      {s.total_points}
                    </td>
                    <td className='text-end'>{s.games_played}</td>
                    <td className='text-end'>{s.best_score}</td>
                    <td className='text-end'>{s.worst_score}</td>
                    <td className='text-end pe-3'>{s.avg_points}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
