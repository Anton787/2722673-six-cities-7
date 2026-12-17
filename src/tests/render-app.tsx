import {Provider} from 'react-redux';
import {render} from '@testing-library/react';
import type MockAdapter from 'axios-mock-adapter';
import {checkAuth, resetAuthorization} from '@/store/auth-actions';
import {fetchOffers} from '@/store/action';
import {createTestStore, TEST_DETAILS, TEST_OFFER, TEST_USER} from '@/tests/test-utils';
import App from '@/app';

export function renderApp(path: string, session: 'guest' | 'user' | 'unknown' = 'guest', setup?: (mock: MockAdapter) => void) {
  window.history.replaceState(null, '', path);
  const {store, mock} = createTestStore();
  if (session === 'user') {
    store.dispatch(checkAuth.fulfilled(TEST_USER, 'session', undefined));
  } else if (session === 'guest') {
    store.dispatch(resetAuthorization());
  }

  mock.onGet('/offers/one').reply(200, TEST_DETAILS);
  mock.onGet('/offers/one/nearby').reply(200, []);
  mock.onGet('/comments/one').reply(200, []);
  mock.onGet('/favorite').reply(200, []);
  store.dispatch(fetchOffers.pending('list', undefined));
  const offers = [
    TEST_OFFER,
    {...TEST_OFFER, id: 'two', title: 'Budget room', price: 20, rating: 3},
    {...TEST_OFFER, id: 'three', title: 'Loft', price: 75, rating: 5},
  ];
  store.dispatch(fetchOffers.fulfilled(offers, 'list', undefined));

  setup?.(mock);
  const view = render(<Provider store={store}><App /></Provider>);
  return {...view, mock, store};
}
