// components
import { Button } from 'react-bootstrap';

// css
import './AddScoreButton.css';

export default function AddScoreButton({
  onClickHandler: clickHandler,
}: {
  onClickHandler: () => void;
}) {
  return (
    <Button onClick={clickHandler} variant='danger' size='lg'>
      Add Score
    </Button>
  );
}
