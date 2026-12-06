import React from 'react';
import ReactDOM from 'react-dom/client';
import {Provider} from 'react-redux';
import {store} from '@/store';
import {loadOffers} from '@/store/action';
import App from '@/app';
import {offers} from '@/mocks/offers';
import {favorites} from '@/mocks/favorites';
import {detailedOffers} from '@/mocks/detailed-offers';
import {comments} from '@/mocks/comments';

store.dispatch(loadOffers(offers));

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App favorites={favorites} detailedOffers={detailedOffers} comments={comments} />
    </Provider>
  </React.StrictMode>
);

