import {expect, it} from 'vitest';
import {createTestStore, TEST_DETAILS, TEST_OFFER, TEST_REVIEW} from '@/tests/test-utils';
import {fetchOfferDetails, fetchOffers, submitReview} from '@/store/action';

it('rejects invalid offers', async () => {
  const {store, mock} = createTestStore();
  mock.onGet('/offers').reply(200, [{}]);
  await store.dispatch(fetchOffers());
  expect(store.getState().offers.offersStatus).toBe('error');
});

it('distinguishes a missing offer from unavailable related resources', async () => {
  const {store, mock} = createTestStore();
  mock.onGet('/offers/one').reply(200, TEST_DETAILS);
  mock.onAny().reply(404);
  await store.dispatch(fetchOfferDetails('one'));
  expect(store.getState().offer.details).toMatchObject({
    status: 'success', data: {commentsUnavailable: true, nearbyUnavailable: true},
  });
  await store.dispatch(fetchOfferDetails('missing'));
  expect(store.getState().offer.details?.status).toBe('not-found');
});

it('loads the offer, nearby places and reviews together', async () => {
  const {store, mock} = createTestStore();
  const nearby = {...TEST_OFFER, id: 'two'};
  mock.onGet('/offers/one').reply(200, TEST_DETAILS);
  mock.onGet('/offers/one/nearby').reply(200, [nearby]);
  mock.onGet('/comments/one').reply(200, [TEST_REVIEW]);
  await store.dispatch(fetchOfferDetails('one'));
  expect(store.getState().offer.details?.data).toEqual({
    offer: TEST_DETAILS,
    nearbyOffers: [nearby],
    comments: [TEST_REVIEW],
    nearbyUnavailable: false,
    commentsUnavailable: false,
  });
});

it('reports an offer loading error for a server failure', async () => {
  const {store, mock} = createTestStore();
  mock.onAny().reply(500);
  await store.dispatch(fetchOfferDetails('one'));
  expect(store.getState().offer.details?.status).toBe('error');
});

it('posts the review and adds it to the loaded offer only once', async () => {
  const {store, mock} = createTestStore();
  const review = {comment: TEST_REVIEW.comment, rating: TEST_REVIEW.rating};
  mock.onGet('/offers/one').reply(200, TEST_DETAILS);
  mock.onGet('/offers/one/nearby').reply(200, []);
  mock.onGet('/comments/one').reply(200, []);
  mock.onPost('/comments/one', review).reply(201, TEST_REVIEW);
  await store.dispatch(fetchOfferDetails('one'));
  const result = await store.dispatch(submitReview({offerId: 'one', review}));
  expect(submitReview.fulfilled.match(result)).toBe(true);
  store.dispatch(result);
  expect(store.getState().offer.details?.data?.comments).toEqual([TEST_REVIEW]);
});

it('rejects a failed review submission', async () => {
  const {store, mock} = createTestStore();
  mock.onPost('/comments/one').reply(500);
  const result = await store.dispatch(submitReview({offerId: 'one', review: TEST_REVIEW}));
  expect(submitReview.rejected.match(result)).toBe(true);
});

it('rejects details for a different offer ID', async () => {
  const {store, mock} = createTestStore();
  mock.onGet('/offers/one').reply(200, {...TEST_DETAILS, id: 'other'});
  mock.onAny().reply(200, []);
  await store.dispatch(fetchOfferDetails('one'));
  expect(store.getState().offer.details).toMatchObject({status: 'error', data: null});
});

it('keeps nearby offers when the reviews response is malformed', async () => {
  const {store, mock} = createTestStore();
  const nearby = {...TEST_OFFER, id: 'two'};
  mock.onGet('/offers/one').reply(200, TEST_DETAILS);
  mock.onGet('/offers/one/nearby').reply(200, [nearby]);
  mock.onGet('/comments/one').reply(200, [{...TEST_REVIEW, date: 'invalid'}]);
  await store.dispatch(fetchOfferDetails('one'));
  expect(store.getState().offer.details?.data).toMatchObject({
    offer: TEST_DETAILS,
    comments: [],
    commentsUnavailable: true,
    nearbyOffers: [nearby],
    nearbyUnavailable: false,
  });
});
