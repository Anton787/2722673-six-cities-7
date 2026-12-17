import {render, screen} from '@testing-library/react';
import {expect, it, vi} from 'vitest';
import {TestId} from '@/constants/test-id';
import {CITIES} from '@/constants/city';
import CitiesList from '@/components/cities-list/cities-list';

it('renders all cities and marks the selected city', () => {
  render(<CitiesList cities={CITIES} selectedCity="Hamburg" onCityChange={vi.fn()} />);
  const buttons = screen.getAllByTestId(TestId.CityButton);
  expect(buttons).toHaveLength(CITIES.length);
  const selected = buttons.filter((button) => button.getAttribute('aria-pressed') === 'true');
  expect(selected).toHaveLength(1);
  expect(selected[0]).toHaveTextContent('Hamburg');
});
