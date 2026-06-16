import { useState, useEffect } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import type { Player } from '../../types';
import { API_BASE } from '../../api';

interface PlayerEntry {
  id: string;
  player_id: string;
  points: string;
}

function emptyEntry(): PlayerEntry {
  return { id: crypto.randomUUID(), player_id: '', points: '' };
}

export default function AddScoreView() {
  const [date, setDate] = useState('');
  const [entries, setEntries] = useState<PlayerEntry[]>([emptyEntry(), emptyEntry()]);
  const [availablePlayers, setAvailablePlayers] = useState<Player[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/players`)
      .then(r => r.json())
      .then(setAvailablePlayers);
  }, []);

  function addEntry() {
    setEntries(prev => [...prev, emptyEntry()]);
  }

  function removeEntry(id: string) {
    setEntries(prev => prev.filter(e => e.id !== id));
  }

  function updateEntry(id: string, field: 'player_id' | 'points', value: string) {
    setEntries(prev => prev.map(e => (e.id === id ? { ...e, [field]: value } : e)));
  }

  function playersForRow(rowId: string): Player[] {
    const taken = new Set(entries.filter(e => e.id !== rowId && e.player_id).map(e => e.player_id));
    return availablePlayers.filter(p => !taken.has(String(p.id)));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const res = await fetch(`${API_BASE}/api/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date,
        results: entries.map(e => ({ player_id: Number(e.player_id), points: Number(e.points) })),
      }),
    });

    if (res.ok) {
      setSuccess('Jogo guardado com sucesso!');
      setDate('');
      setEntries([emptyEntry(), emptyEntry()]);
    } else {
      const data = await res.json();
      setError(data.error ?? 'Erro ao guardar jogo');
    }
  }

  return (
    <div className="d-flex justify-content-center py-5">
      <Card style={{ width: '100%', maxWidth: '480px' }}>
        <Card.Header as="h5" className="bg-cc-orange text-white">
          Adicionar Jogo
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

          {availablePlayers.length === 0 ? (
            <p className="text-muted">
              Adicione jogadores antes de registar um jogo.
            </p>
          ) : (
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
                  <span className="flex-grow-1 small text-muted text-uppercase">Jogador</span>
                  <span
                    className="small text-muted text-uppercase"
                    style={{ width: '80px', textAlign: 'right' }}
                  >
                    Pontos
                  </span>
                </div>
                {entries.map((entry, index) => (
                  <div
                    key={entry.id}
                    className={`d-flex align-items-center px-2 py-1 gap-2${index < entries.length - 1 ? ' border-bottom' : ''}`}
                  >
                    <Form.Select
                      className="border-0 shadow-none"
                      value={entry.player_id}
                      onChange={e => updateEntry(entry.id, 'player_id', e.target.value)}
                      required
                    >
                      <option value="">Selecionar...</option>
                      {playersForRow(entry.id).map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </Form.Select>
                    <Form.Control
                      type="number"
                      className="border-0 shadow-none text-end"
                      placeholder="0"
                      value={entry.points}
                      onChange={e => updateEntry(entry.id, 'points', e.target.value)}
                      style={{ width: '80px' }}
                      min={0}
                      required
                    />
                    {entries.length > 2 && (
                      <button
                        type="button"
                        className="btn btn-link text-cc-orange p-0 lh-1"
                        onClick={() => removeEntry(entry.id)}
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
                onClick={addEntry}
              >
                + Adicionar Jogador
              </button>

              <div className="d-grid">
                <Button type="submit" className="btn-cc-orange" size="lg">
                  Guardar Jogo
                </Button>
              </div>
            </Form>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
