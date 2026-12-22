import '../../styles/pages/states.css';

interface SpinnerProps {
  text?: string;
}

function Spinner({text = 'Loading offers...'}: SpinnerProps) {
  return (
    <div className="loader" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="loader__text">{text}</span>
    </div>
  );
}

export default Spinner;
