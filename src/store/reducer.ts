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
}

const initialState: OffersState = {
  city: DEFAULT_CITY,
  offers: [],
  offersStatus: 'loading',
};

const offers = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.offersStatus = 'loading';
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.offersStatus = 'success';
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.offersStatus = 'error';
    });
});

export const reducer = combineReducers({offers, offer, user, favorites});
