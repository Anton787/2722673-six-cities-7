import {render, screen} from '@testing-library/react';
import {expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import Spinner from '@/components/spinner/spinner';

it('renders the loading status', () => {
  render(<Spinner />);
  const spinner = screen.getByTestId(TestId.Spinner);
  expect(spinner).toHaveAttribute('role', 'status');
  expect(spinner).toHaveTextContent('Loading');
});
