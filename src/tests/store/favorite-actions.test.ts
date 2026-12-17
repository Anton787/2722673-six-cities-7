import {afterEach, expect, it, vi} from 'vitest';
import {createTestStore, TEST_OFFER, TEST_USER} from '@/tests/test-utils';
import {checkAuth, resetAuthorization} from '@/store/auth-actions';
import {changeFavorite, fetchFavorites, toggleFavorite} from '@/store/favorite-actions';

afterEach(() => {
  vi.useRealTimers();
});

it('loads saved offers and removes a bookmark', async () => {
  const {store, mock} = createTestStore();
  store.dispatch(checkAuth.fulfilled(TEST_USER, 'session', undefined));
  const saved = {...TEST_OFFER, isFavorite: true};
  mock.onGet('/favorite').reply(200, [saved]);
  mock.onPost('/favorite/one/0').reply(200, TEST_OFFER);
  await store.dispatch(fetchFavorites());
  expect(store.getState().favorites.offers).toEqual([saved]);
  await store.dispatch(changeFavorite({offerId: 'one', isFavorite: false}));
  expect(store.getState().favorites.offers).toEqual([]);
});

it('reports a failed favorites load', async () => {
  const {store, mock} = createTestStore();
  store.dispatch(checkAuth.fulfilled(TEST_USER, 'session', undefined));
  mock.onGet('/favorite').reply(500);
  await store.dispatch(fetchFavorites());
  expect(store.getState().favorites.status).toBe('error');
});

it('skips both favorites requests for a guest', async () => {
  const {store, mock} = createTestStore();
  store.dispatch(resetAuthorization());
  await store.dispatch(fetchFavorites());
  await store.dispatch(changeFavorite({offerId: 'one', isFavorite: true}));
  expect(mock.history.get).toHaveLength(0);
  expect(mock.history.post).toHaveLength(0);
});

it('keeps independent timers and ignores a cancelled click after reselecting the same offer', async () => {
  const {store, mock} = createTestStore();
  store.dispatch(checkAuth.fulfilled(TEST_USER, 'session', undefined));
  mock.onGet('/favorite').reply(200, []);
  await store.dispatch(fetchFavorites());
  const saved = {...TEST_OFFER, isFavorite: true};
  mock.onPost('/favorite/one/1').reply(200, saved);
  mock.onPost('/favorite/two/1').reply(200, {...saved, id: 'two'});
  vi.useFakeTimers();
  store.dispatch(toggleFavorite({offerId: 'one', isFavorite: true}));
  store.dispatch(toggleFavorite({offerId: 'two', isFavorite: true}));
  vi.advanceTimersByTime(100);
  store.dispatch(toggleFavorite({offerId: 'one', isFavorite: false}));
  store.dispatch(toggleFavorite({offerId: 'one', isFavorite: true}));
  await vi.advanceTimersByTimeAsync(200);
  expect(mock.history.post.map(({url}) => url)).toEqual(['/favorite/two/1']);
  await vi.advanceTimersByTimeAsync(100);
  expect(mock.history.post.map(({url}) => url)).toEqual(['/favorite/two/1', '/favorite/one/1']);
});

it('does not send a queued bookmark in a new session', async () => {
  const {store, mock} = createTestStore();
  store.dispatch(checkAuth.fulfilled(TEST_USER, 'first', undefined));
  mock.onGet('/favorite').reply(200, []);
  await store.dispatch(fetchFavorites());
  vi.useFakeTimers();
  store.dispatch(toggleFavorite({offerId: 'one', isFavorite: true}));
  store.dispatch(resetAuthorization());
  store.dispatch(checkAuth.fulfilled(TEST_USER, 'second', undefined));
  await store.dispatch(fetchFavorites());
  await vi.advanceTimersByTimeAsync(300);
  expect(mock.history.post).toHaveLength(0);
});
