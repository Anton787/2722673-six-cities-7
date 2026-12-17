import {fireEvent, screen} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import {renderApp} from '@/tests/render-app';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

it('returns from the 404 page to the city list', () => {
  renderApp('/404');
  fireEvent.click(screen.getByRole('link', {name: 'Вернуться на главную'}));
  expect(screen.getByTestId(TestId.MainTitle)).toBeInTheDocument();
  expect(window.location.pathname).toBe('/');
});
