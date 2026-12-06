import {combineReducers, createReducer} from '@reduxjs/toolkit';
import type {Offer} from '@/types/offer';
import {DEFAULT_CITY} from '@/constants/city';
import {changeCity, fetchOfferDetails, fetchOffers, submitReview} from './action';
import type {OfferDetails} from './action';
import {user} from './user';

type LoadingStatus = 'loading' | 'success' | 'error';
type DetailsStatus = LoadingStatus | 'not-found';

interface OffersState {
  city: string;
  offers: Offer[];
  offersStatus: LoadingStatus;
  details: {
    id: string;
    requestId: string;
    status: DetailsStatus;
    data: OfferDetails | null;
  } | null;
}

const initialState: OffersState = {
  city: DEFAULT_CITY,
  offers: [],
  offersStatus: 'loading',
  details: null,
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
    })
    .addCase(fetchOfferDetails.pending, (state, {meta}) => {
      state.details = {id: meta.arg, requestId: meta.requestId, status: 'loading', data: null};
    })
    .addCase(fetchOfferDetails.fulfilled, (state, {meta, payload}) => {
      if (state.details?.requestId === meta.requestId) {
        state.details.status = 'success';
        state.details.data = payload;
      }
    })
    .addCase(submitReview.fulfilled, (state, {meta, payload}) => {
      if (state.details?.id === meta.arg.offerId && state.details.data) {
        const {comments} = state.details.data;
        if (!comments.some((comment) => comment.id === payload.id)) {
          comments.unshift(payload);
        }
      }
    })
    .addCase(fetchOfferDetails.rejected, (state, {meta, payload}) => {
      if (state.details?.requestId === meta.requestId) {
        state.details.status = payload ?? 'error';
      }
    });
});

export const reducer = combineReducers({offers, user});
