import { useState } from 'react';
import { Container, Nav, Navbar } from 'react-bootstrap';
import AddScoreView from './components/AddScoreView/AddScoreView';
import AddPlayerView from './components/AddPlayerView/AddPlayerView';

type View = 'add-game' | 'add-player';

function App() {
  const [activeView, setActiveView] = useState<View>('add-game');

  return (
    <>
      <Navbar bg="dark" data-bs-theme="dark" expand="sm" sticky="top">
        <Container>
          <Navbar.Brand className="fw-bold text-cc-orange">Carcassonne</Navbar.Brand>
          <Navbar.Toggle aria-controls="main-nav" />
          <Navbar.Collapse id="main-nav">
            <Nav activeKey={activeView} onSelect={k => setActiveView(k as View)}>
              <Nav.Link eventKey="add-game">Adicionar Jogo</Nav.Link>
              <Nav.Link eventKey="add-player">Jogadores</Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {activeView === 'add-game' && <AddScoreView />}
      {activeView === 'add-player' && <AddPlayerView />}
    </>
  );
}

export default App;
