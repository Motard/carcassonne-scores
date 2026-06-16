import { useState, useEffect } from 'react';
import { Card, Table } from 'react-bootstrap';
import type { PlayerStats } from '../../types';
import { API_BASE } from '../../api';

const MEDALS = ['🥇', '🥈', '🥉'];

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function RankingView() {
  const [stats, setStats] = useState<PlayerStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/leaderboard`)
      .then((r) => r.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className='d-flex justify-content-center py-5'>
        <p className='text-muted'>A carregar...</p>
      </div>
    );
  }

  if (stats.length === 0) {
    return (
      <div className='d-flex justify-content-center py-5'>
        <p className='text-muted'>Ainda não há jogos registados.</p>
      </div>
    );
  }

  return (
    <div className='d-flex flex-column align-items-center py-5 gap-4'>
      <Card style={{ width: '100%', maxWidth: '600px' }}>
        <Card.Header as='h5' className='bg-cc-orange text-white'>
          Ranking
        </Card.Header>
        <Card.Body className='p-0'>
          <Table className='mb-0' hover responsive>
            <thead className='table-light'>
              <tr>
                <th className='ps-3'>#</th>
                <th>Jogador</th>
                <th className='text-end'>Vitórias</th>
                <th className='text-end'>Empates</th>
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
                    {s.victories}
                  </td>
                  <td className='text-end'>{s.draws}</td>
                  <td className='text-end'>{s.total_points}</td>
                  <td className='text-end'>{s.games_played}</td>
                  <td className='text-end'>{s.best_score}</td>
                  <td className='text-end'>{s.worst_score}</td>
                  <td className='text-end pe-3'>{s.avg_points}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Card style={{ width: '100%', maxWidth: '600px' }}>
        <Card.Header as='h5' className='bg-cc-orange text-white'>
          Recordes por Jogador
        </Card.Header>
        <Card.Body className='p-0'>
          <Table className='mb-0' hover responsive>
            <thead className='table-light'>
              <tr>
                <th className='ps-3'>Jogador</th>
                <th className='text-end'>Melhor</th>
                <th className='text-end'>Data</th>
                <th className='text-end'>Pior</th>
                <th className='text-end pe-3'>Data</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s) => (
                <tr key={s.id}>
                  <td className='ps-3 fw-semibold'>{s.player_name}</td>
                  <td className='text-end text-cc-orange fw-bold'>
                    {s.best_score}
                  </td>
                  <td className='text-end text-muted small'>
                    {formatDate(s.best_score_date)}
                  </td>
                  <td className='text-end'>{s.worst_score}</td>
                  <td className='text-end text-muted small pe-3'>
                    {formatDate(s.worst_score_date)}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
}
