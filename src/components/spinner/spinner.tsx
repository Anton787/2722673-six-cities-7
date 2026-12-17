import {TestId} from '@/constants/test-id';
import './spinner.css';

function Spinner() {
  return (
    <div className="spinner" role="status" data-testid={TestId.Spinner}>
      <span className="spinner__icon" aria-hidden="true" />
      Loading…
    </div>
  );
}

export default Spinner;
