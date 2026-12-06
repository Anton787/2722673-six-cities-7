import React from 'react';
import ReactDOM from 'react-dom/client';
import {Provider} from 'react-redux';
import {store} from '@/store';
import {fetchOffers} from '@/store/action';
import {checkAuth} from '@/store/auth-actions';
import App from '@/app';

void store.dispatch(checkAuth()).then(() => store.dispatch(fetchOffers()));

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);

