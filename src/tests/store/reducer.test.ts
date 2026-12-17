import {expect, it} from 'vitest';
import {createTestStore, TEST_OFFER} from '@/tests/test-utils';
import {changeCity, fetchOffers} from '@/store/action';

it('initializes all domains and updates the selected city', () => {
  const {store} = createTestStore();
  expect(store.getState()).toMatchObject({
    offers: {city: 'Paris', offers: []},
    offer: {details: null},
    user: {authorizationStatus: 'unknown'},
    favorites: {offers: [], status: 'idle'},
  });
  store.dispatch(changeCity('Hamburg'));
  expect(store.getState().offers.city).toBe('Hamburg');
});

it('ignores stale success and failure after a newer list loads', () => {
  const {store} = createTestStore();
  store.dispatch(fetchOffers.pending('old', undefined));
  store.dispatch(fetchOffers.pending('new', undefined));
  store.dispatch(fetchOffers.fulfilled([TEST_OFFER], 'new', undefined));
  store.dispatch(fetchOffers.rejected(new Error(), 'old', undefined));
  store.dispatch(fetchOffers.fulfilled([], 'old', undefined));
  expect(store.getState().offers).toMatchObject({offersStatus: 'success', offers: [TEST_OFFER]});
});
