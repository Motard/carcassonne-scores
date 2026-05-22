import { useState } from 'react';
import AppNavbar, { type View } from './components/AppNavbar/AppNavbar';
import RankingView from './components/RankingView/RankingView';
import HistoricoView from './components/HistoricoView/HistoricoView';
import AddScoreView from './components/AddScoreView/AddScoreView';
import AddPlayerView from './components/AddPlayerView/AddPlayerView';

function App() {
  const [activeView, setActiveView] = useState<View>('ranking');

  return (
    <>
      <AppNavbar activeView={activeView} onSelect={setActiveView} />
      {activeView === 'ranking' && <RankingView />}
      {activeView === 'historico' && <HistoricoView />}
      {activeView === 'add-game' && <AddScoreView />}
      {activeView === 'add-player' && <AddPlayerView />}
    </>
  );
}

export default App;
