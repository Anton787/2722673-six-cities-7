import {expect, it} from 'vitest';
import {createTestStore} from '@/tests/test-utils';
import {fetchOfferDetails} from '@/store/action';

it('keeps the active offer when an older request fails', () => {
  const {store} = createTestStore();
  store.dispatch(fetchOfferDetails.pending('old', 'one'));
  store.dispatch(fetchOfferDetails.pending('current', 'two'));
  store.dispatch(fetchOfferDetails.rejected(new Error(), 'old', 'one'));
  expect(store.getState().offer.details).toMatchObject({id: 'two', status: 'loading'});
});
