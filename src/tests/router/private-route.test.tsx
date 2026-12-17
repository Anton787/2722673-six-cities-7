import {act, screen} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import {renderApp} from '@/tests/render-app';
import {checkAuth, resetAuthorization} from '@/store/auth-actions';
import {TEST_USER} from '@/tests/test-utils';

afterEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

it('keeps favorites private until the session check identifies a guest', async () => {
  const {store, mock} = renderApp('/favorites', 'unknown');
  expect(screen.getByTestId(TestId.Spinner)).toBeInTheDocument();
  expect(window.location.pathname).toBe('/favorites');
  expect(mock.history.get).toHaveLength(0);
  act(() => {
    store.dispatch(resetAuthorization());
  });
  expect(await screen.findByTestId(TestId.EmailInput)).toBeInTheDocument();
  expect(window.location.pathname).toBe('/login');
});

it('opens the private page when the session is restored', async () => {
  const {store, mock} = renderApp('/favorites', 'unknown');
  mock.onGet('/login').reply(200, {...TEST_USER, token: 'restored'});
  await act(async () => {
    await store.dispatch(checkAuth());
  });
  expect(await screen.findByTestId(TestId.EmptyFavoritesTitle)).toBeInTheDocument();
  expect(localStorage.getItem('six-cities-token')).toBe('restored');
  expect(window.location.pathname).toBe('/favorites');
});
