import {expect, it} from 'vitest';
import {favorites} from '@/store/favorites';
import {changeFavorite, fetchFavorites} from '@/store/favorite-actions';
import {resetAuthorization} from '@/store/auth-actions';
import {TEST_OFFER} from '@/tests/test-utils';

it('ignores a late favorites response after signing out', () => {
  const loading = favorites(undefined, fetchFavorites.pending('list', undefined));
  const guest = favorites(loading, resetAuthorization());
  const saved = {...TEST_OFFER, isFavorite: true};
  expect(favorites(guest, fetchFavorites.fulfilled([saved], 'list', undefined))).toEqual(guest);
});

it('clears stale bookmark errors only after a successful reload', () => {
  const args = {offerId: TEST_OFFER.id, isFavorite: true};
  const pending = favorites(undefined, changeFavorite.pending('save', args));
  const failed = favorites(pending, changeFavorite.rejected(new Error(), 'save', args));
  const loading = favorites(failed, fetchFavorites.pending('list', undefined));
  expect(loading.changes[args.offerId]?.status).toBe('error');
  const loaded = favorites(loading, fetchFavorites.fulfilled([], 'list', undefined));
  expect(loaded.changes).toEqual({});
});
