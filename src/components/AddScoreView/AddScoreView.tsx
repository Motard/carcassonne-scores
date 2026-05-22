import { useState } from 'react';
import { Button, Card, Form } from 'react-bootstrap';

interface PlayerEntry {
  id: string;
  name: string;
  points: string;
}

function emptyPlayer(): PlayerEntry {
  return { id: crypto.randomUUID(), name: '', points: '' };
}

export default function AddScoreView() {
  const [date, setDate] = useState('');
  const [players, setPlayers] = useState<PlayerEntry[]>([emptyPlayer(), emptyPlayer()]);

  function addPlayer() {
    setPlayers(prev => [...prev, emptyPlayer()]);
  }

  function removePlayer(id: string) {
    setPlayers(prev => prev.filter(p => p.id !== id));
  }

  function updatePlayer(id: string, field: 'name' | 'points', value: string) {
    setPlayers(prev => prev.map(p => (p.id === id ? { ...p, [field]: value } : p)));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const gameData = {
      date,
      results: players.map(p => ({ player_name: p.name.trim(), points: Number(p.points) })),
    };
    console.log(gameData);
  }

  return (
    <div className="d-flex justify-content-center py-5">
      <Card style={{ width: '100%', maxWidth: '480px' }}>
        <Card.Header as="h5" className="bg-cc-orange text-white">
          Adicionar Jogo
        </Card.Header>
        <Card.Body className="p-4">
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-4">
              <Form.Label className="fw-semibold">Data do Jogo</Form.Label>
              <Form.Control
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Label className="fw-semibold">Jogadores</Form.Label>
            <div className="border rounded overflow-hidden mb-2">
              <div className="d-flex bg-light px-3 py-2 border-bottom">
                <span className="flex-grow-1 small text-muted text-uppercase">Nome</span>
                <span className="small text-muted text-uppercase" style={{ width: '80px', textAlign: 'right' }}>
                  Pontos
                </span>
              </div>
              {players.map((player, index) => (
                <div
                  key={player.id}
                  className={`d-flex align-items-center px-2 py-1 gap-2${index < players.length - 1 ? ' border-bottom' : ''}`}
                >
                  <Form.Control
                    className="border-0 shadow-none"
                    placeholder={`Jogador ${index + 1}`}
                    value={player.name}
                    onChange={e => updatePlayer(player.id, 'name', e.target.value)}
                    required
                  />
                  <Form.Control
                    type="number"
                    className="border-0 shadow-none text-end"
                    placeholder="0"
                    value={player.points}
                    onChange={e => updatePlayer(player.id, 'points', e.target.value)}
                    style={{ width: '80px' }}
                    min={0}
                    required
                  />
                  {players.length > 2 && (
                    <button
                      type="button"
                      className="btn btn-link text-cc-orange p-0 lh-1"
                      onClick={() => removePlayer(player.id)}
                      aria-label="Remover jogador"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-link text-cc-orange text-decoration-none p-0 mb-4"
              onClick={addPlayer}
            >
              + Adicionar Jogador
            </button>

            <div className="d-grid">
              <Button type="submit" className="btn-cc-orange" size="lg">
                Guardar Jogo
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}
