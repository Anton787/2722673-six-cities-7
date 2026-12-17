import {render, screen} from '@testing-library/react';
import {expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import NoPlaces from '@/components/no-places/no-places';

it('names the city when there are no offers', () => {
  render(<NoPlaces city="Cologne" />);
  expect(screen.getByTestId(TestId.NoPlacesTitle)).toHaveTextContent('No places to stay available');
  expect(screen.getByTestId(TestId.NoPlacesDescription)).toHaveTextContent(/in Cologne/);
});
