import { useState, useEffect } from 'react';
import { Alert, Button, Card, Form, ListGroup } from 'react-bootstrap';
import type { Player } from '../../types';

export default function AddPlayerView() {
  const [name, setName] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPlayers();
  }, []);

  async function fetchPlayers() {
    const res = await fetch('/api/players');
    setPlayers(await res.json());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const res = await fetch('/api/players', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    if (res.ok) {
      setSuccess(`Jogador "${name}" adicionado com sucesso!`);
      setName('');
      fetchPlayers();
    } else {
      const data = await res.json();
      setError(data.error ?? 'Erro ao adicionar jogador');
    }
  }

  async function handleDelete(player: Player) {
    await fetch(`/api/players/${player.id}`, { method: 'DELETE' });
    setPlayers(prev => prev.filter(p => p.id !== player.id));
  }

  return (
    <div className="d-flex justify-content-center py-5">
      <Card style={{ width: '100%', maxWidth: '480px' }}>
        <Card.Header as="h5" className="bg-cc-orange text-white">
          Adicionar Jogador
        </Card.Header>
        <Card.Body className="p-4">
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert variant="success" dismissible onClose={() => setSuccess('')}>
              {success}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Nome do Jogador</Form.Label>
              <Form.Control
                type="text"
                placeholder="Ex: Paulo"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </Form.Group>
            <div className="d-grid mb-4">
              <Button type="submit" className="btn-cc-orange">
                Guardar Jogador
              </Button>
            </div>
          </Form>

          {players.length > 0 && (
            <>
              <p className="fw-semibold text-muted text-uppercase small mb-2">Jogadores</p>
              <ListGroup>
                {players.map(player => (
                  <ListGroup.Item
                    key={player.id}
                    className="d-flex justify-content-between align-items-center"
                  >
                    {player.name}
                    <button
                      type="button"
                      className="btn btn-link text-cc-orange p-0 lh-1"
                      onClick={() => handleDelete(player)}
                      aria-label={`Remover ${player.name}`}
                    >
                      ×
                    </button>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
