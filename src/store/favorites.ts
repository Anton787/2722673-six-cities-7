import {createReducer} from '@reduxjs/toolkit';
import {cancelFavorite, changeFavorite, fetchFavorites, queueFavorite} from './favorite-actions';
import {logout, resetAuthorization} from './auth-actions';
import type {Offer} from '@/types/offer';

type FavoritesStatus = 'idle' | 'loading' | 'success' | 'error';

type FavoriteChange =
  | {status: 'queued'; isFavorite: boolean}
  | {status: 'loading'; requestId: string; isFavorite: boolean}
  | {status: 'error'};

interface FavoritesState {
  offers: Offer[];
  status: FavoritesStatus;
  requestId: string | null;
  changes: Partial<Record<string, FavoriteChange>>;
}

const INITIAL_STATE: FavoritesState = {
  offers: [],
  status: 'idle',
  requestId: null,
  changes: {},
};

export const favorites = createReducer(INITIAL_STATE, (builder) => {
  builder
    .addCase(resetAuthorization, () => INITIAL_STATE)
    .addCase(logout.fulfilled, (state, {payload}) => payload ? INITIAL_STATE : state)
    .addCase(fetchFavorites.pending, (state, {meta}) => {
      state.status = 'loading';
      state.requestId = meta.requestId;
    })
    .addCase(fetchFavorites.fulfilled, (state, {meta, payload}) => {
      if (state.requestId === meta.requestId) {
        state.offers = payload;
        state.changes = {};
        state.status = 'success';
        state.requestId = null;
      }
    })
    .addCase(fetchFavorites.rejected, (state, {meta}) => {
      if (state.requestId === meta.requestId) {
        state.status = 'error';
        state.requestId = null;
      }
    })
    .addCase(queueFavorite, (state, {payload}) => {
      state.changes[payload.offerId] = {status: 'queued', isFavorite: payload.isFavorite};
    })
    .addCase(cancelFavorite, (state, {payload}) => {
      if (state.changes[payload]?.status === 'queued') {
        delete state.changes[payload];
      }
    })
    .addCase(changeFavorite.pending, (state, {meta}) => {
      state.changes[meta.arg.offerId] = {requestId: meta.requestId, status: 'loading', isFavorite: meta.arg.isFavorite};
    })
    .addCase(changeFavorite.fulfilled, (state, {meta, payload}) => {
      const change = state.changes[payload.id];
      if (change?.status !== 'loading' || change.requestId !== meta.requestId) {
        return;
      }

      const index = state.offers.findIndex(({id}) => id === payload.id);

      if (payload.isFavorite && index === -1) {
        state.offers.unshift(payload);
      } else if (payload.isFavorite) {
        state.offers[index] = payload;
      } else if (index !== -1) {
        state.offers.splice(index, 1);
      }

      delete state.changes[payload.id];
    })
    .addCase(changeFavorite.rejected, (state, {meta}) => {
      const change = state.changes[meta.arg.offerId];
      if (change?.status === 'loading' && change.requestId === meta.requestId) {
        state.changes[meta.arg.offerId] = {status: 'error'};
        state.status = 'idle';
      }
    });
});
