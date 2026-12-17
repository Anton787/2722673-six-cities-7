import {act, fireEvent, screen, waitFor} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {TestId} from '@/constants/test-id';
import {renderApp} from '@/tests/render-app';
import {TEST_OFFER} from '@/tests/test-utils';

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

it('takes guests to login without changing favorites', () => {
  const {mock} = renderApp('/');
  fireEvent.click(screen.getAllByTestId(TestId.FavoriteButton)[0]);
  expect(screen.getByTestId(TestId.EmailInput)).toBeInTheDocument();
  expect(mock.history.post).toHaveLength(0);
});

it('updates bookmarks immediately and cancels a quick second click', async () => {
  const {mock} = renderApp('/', 'user');
  mock.onPost('/favorite/one/1').reply(200, {...TEST_OFFER, isFavorite: true});
  const button = screen.getAllByTestId(TestId.FavoriteButton)[0];
  await waitFor(() => expect(button).toBeEnabled());
  vi.useFakeTimers();
  fireEvent.click(button);
  const count = screen.getByTestId(TestId.FavoritesCount);
  expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(count).toHaveTextContent(/^1$/);
  vi.advanceTimersByTime(200);
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(count).toHaveTextContent(/^0$/);
  await vi.advanceTimersByTimeAsync(300);
  expect(mock.history.post).toHaveLength(0);
  fireEvent.click(button);
  vi.advanceTimersByTime(299);
  expect(mock.history.post).toHaveLength(0);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1);
  });
  expect(mock.history.post).toHaveLength(1);
  expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByTestId(TestId.FavoritesCount)).toHaveTextContent(/^1$/);
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(count).toHaveTextContent(/^0$/);
  fireEvent.click(button);
  expect(count).toHaveTextContent(/^1$/);
});

it('reconciles an ambiguous bookmark failure with the server', async () => {
  const {mock} = renderApp('/', 'user');
  const button = screen.getAllByTestId(TestId.FavoriteButton)[0];
  await waitFor(() => expect(button).toBeEnabled());
  mock.onPost('/favorite/one/1').networkError();
  mock.onGet('/favorite').reply(200, [{...TEST_OFFER, isFavorite: true}]);
  fireEvent.click(button);
  await waitFor(() => expect(mock.history.get).toHaveLength(2));
  await waitFor(() => expect(button).toBeEnabled());
  expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByTestId(TestId.FavoritesCount)).toHaveTextContent(/^1$/);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('rolls back the immediate bookmark and count when the server confirms no change', async () => {
  const {mock} = renderApp('/', 'user');
  const button = screen.getAllByTestId(TestId.FavoriteButton)[0];
  await waitFor(() => expect(button).toBeEnabled());
  mock.onPost('/favorite/one/1').reply(500);
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByTestId(TestId.FavoritesCount)).toHaveTextContent(/^1$/);
  await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'false'));
  await waitFor(() => expect(button).toBeEnabled());
  expect(screen.getByTestId(TestId.FavoritesCount)).toHaveTextContent(/^0$/);
});

it.each([100, 350])('refreshes favorites after navigation %i ms after the click', async (delay) => {
  const {mock} = renderApp('/', 'user');
  const button = screen.getAllByTestId(TestId.FavoriteButton)[0];
  await waitFor(() => expect(button).toBeEnabled());
  const saved = {...TEST_OFFER, isFavorite: true};
  mock.onPost('/favorite/one/1').reply(() => new Promise((resolve) => {
    window.setTimeout(() => resolve([200, saved]), 100);
  }));
  mock.onGet('/favorite').reply(200, [saved]);
  vi.useFakeTimers();
  fireEvent.click(button);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(delay);
  });
  fireEvent.click(screen.getByTestId(TestId.ProfileLink));
  expect(window.location.pathname).toBe('/favorites');
  expect(mock.history.get).toHaveLength(1);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(400 - delay);
  });
  expect(mock.history.post).toHaveLength(1);
  expect(mock.history.get).toHaveLength(2);
  expect(screen.getByTestId(TestId.OfferLink)).toHaveTextContent(saved.title);
});
