import {createReducer} from '@reduxjs/toolkit';
import type {Offer} from '@/types/offer';
import {DEFAULT_CITY} from '@/constants/city';
import {changeCity, loadOffers} from './action';

interface AppState {
  city: string;
  offers: Offer[];
}

const initialState: AppState = {
  city: DEFAULT_CITY,
  offers: [],
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(loadOffers, (state, action) => {
      state.offers = action.payload;
    });
});
