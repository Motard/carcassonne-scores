import { useState, useEffect } from 'react';
import { Card } from 'react-bootstrap';
import type { Game } from '../../types';

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-PT', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function HistoricoView() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/games')
      .then((r) => r.json())
      .then((data) => {
        setGames(data);
        setLoading(false);
      });
  }, []);

  async function handleDelete(id: number) {
    await fetch(`/api/games/${id}`, { method: 'DELETE' });
    setGames((prev) => prev.filter((g) => g.id !== id));
  }

  return (
    <div className='d-flex justify-content-center py-5'>
      <div style={{ width: '100%', maxWidth: '600px' }}>
        <h5 className='fw-bold mb-4'>Histórico de Jogos</h5>

        {loading ? (
          <p className='text-muted'>A carregar...</p>
        ) : games.length === 0 ? (
          <p className='text-muted'>Ainda não há jogos registados.</p>
        ) : (
          games.map((game) => (
            <Card key={game.id} className='mb-3'>
              <Card.Header className='d-flex justify-content-between align-items-center bg-light'>
                <span className='fw-semibold text-capitalize'>
                  {formatDate(game.date)}
                </span>
                <button
                  type='button'
                  className='btn btn-link text-cc-orange p-0 lh-1'
                  onClick={() => handleDelete(game.id)}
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
                        backgroundColor: i === 0 ? '#fd7e14' : '#6c757d',
                      }}
                    >
                      {r.points} pts
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
