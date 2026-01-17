// framework
import { useState } from 'react';

// components
import AddScoreButton from './components/AddScoreButton/AddScoreButton';

function App() {
  let [showAddScoreView, setShowAddScoreView] = useState(false);

  function addScoreClickHandler() {
    setShowAddScoreView(true);
  }

  return (
    <>
      {!showAddScoreView && (
        <AddScoreButton onClickHandler={addScoreClickHandler} />
      )}
    </>
  );
}

export default App;
