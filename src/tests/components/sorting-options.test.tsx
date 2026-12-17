import {render, screen} from '@testing-library/react';
import {expect, it, vi} from 'vitest';
import {TestId} from '@/constants/test-id';
import {SortType} from '@/constants/sorting';
import SortingOptions from '@/components/sorting-options/sorting-options';

it('shows the current sort order with the menu closed', () => {
  render(<SortingOptions sorting={SortType.TopRatedFirst} onSortingChange={vi.fn()} />);
  const toggle = screen.getByTestId(TestId.SortingToggle);
  expect(toggle).toHaveAccessibleName('Top rated first');
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
