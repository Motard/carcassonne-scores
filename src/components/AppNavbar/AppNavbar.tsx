import { Container, Nav, Navbar } from 'react-bootstrap';

export type View = 'ranking' | 'historico' | 'add-game' | 'add-player';

export default function AppNavbar({
  activeView,
  onSelect,
}: {
  activeView: View;
  onSelect: (view: View) => void;
}) {
  return (
    <Navbar bg="dark" data-bs-theme="dark" expand="sm" sticky="top">
      <Container>
        <Navbar.Brand className="fw-bold text-cc-orange">Carcassonne</Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav activeKey={activeView} onSelect={k => onSelect(k as View)}>
            <Nav.Link eventKey="ranking">Ranking</Nav.Link>
            <Nav.Link eventKey="historico">Histórico</Nav.Link>
            <Nav.Link eventKey="add-game">Adicionar Jogo</Nav.Link>
            <Nav.Link eventKey="add-player">Jogadores</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
