import './spinner.css';

function Spinner() {
  return (
    <div className="spinner" role="status">
      <span className="spinner__icon" aria-hidden="true" />
      Loading…
    </div>
  );
}

export default Spinner;
