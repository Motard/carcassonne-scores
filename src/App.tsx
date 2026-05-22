import { useState } from 'react';
import AppNavbar, { type View } from './components/AppNavbar/AppNavbar';
import AddScoreView from './components/AddScoreView/AddScoreView';
import AddPlayerView from './components/AddPlayerView/AddPlayerView';

function App() {
  const [activeView, setActiveView] = useState<View>('add-game');

  return (
    <>
      <AppNavbar activeView={activeView} onSelect={setActiveView} />
      {activeView === 'add-game' && <AddScoreView />}
      {activeView === 'add-player' && <AddPlayerView />}
    </>
  );
}

export default App;
