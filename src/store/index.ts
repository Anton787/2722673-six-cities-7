import {configureStore} from '@reduxjs/toolkit';
import {createApi, setUnauthorizedHandler} from '@/services/api';
import {reducer} from './reducer';
import {resetAuthorization} from './auth-actions';

const api = createApi();

export const store = configureStore({
  reducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: {extraArgument: api},
  }),
});

setUnauthorizedHandler(api, () => {
  store.dispatch(resetAuthorization());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
