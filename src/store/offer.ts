import {createReducer} from '@reduxjs/toolkit';
import {fetchOfferDetails, submitReview} from './action';
import type {OfferDetails} from './action';

type DetailsStatus = 'loading' | 'success' | 'error' | 'not-found';

interface OfferState {
  details: {
    id: string;
    requestId: string;
    status: DetailsStatus;
    data: OfferDetails | null;
  } | null;
}

const INITIAL_STATE: OfferState = {details: null};

export const offer = createReducer(INITIAL_STATE, (builder) => {
  builder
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
