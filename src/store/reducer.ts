import {combineReducers, createReducer} from '@reduxjs/toolkit';
import type {Offer} from '@/types/offer';
import {DEFAULT_CITY} from '@/constants/city';
import {changeCity, fetchOffers} from './action';
import {offer} from './offer';
import {user} from './user';
import {favorites} from './favorites';

type LoadingStatus = 'loading' | 'success' | 'error';

interface OffersState {
  city: string;
  offers: Offer[];
  offersStatus: LoadingStatus;
  requestId: string | null;
}

const INITIAL_STATE: OffersState = {
  city: DEFAULT_CITY,
  requestId: null,
  offers: [],
  offersStatus: 'loading',
};

const offers = createReducer(INITIAL_STATE, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(fetchOffers.pending, (state, {meta}) => {
      state.requestId = meta.requestId;
      state.offersStatus = 'loading';
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      if (state.requestId !== action.meta.requestId) {
        return;
      }
      state.requestId = null;
      state.offers = action.payload;
      state.offersStatus = 'success';
    })
    .addCase(fetchOffers.rejected, (state, {meta}) => {
      if (state.requestId !== meta.requestId) {
        return;
      }
      state.requestId = null;
      state.offersStatus = 'error';
    });
});

export const reducer = combineReducers({offers, offer, user, favorites});
