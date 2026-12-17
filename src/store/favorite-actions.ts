import {createAction, createAsyncThunk} from '@reduxjs/toolkit';
import type {AxiosInstance} from 'axios';
import {ApiRoute} from '@/constants/api';
import {isOffer, isOffersResponse} from '@/services/offer-validation';
import {selectHasPendingFavorites} from './selectors';
import type {Offer} from '@/types/offer';
import type {AppDispatch, RootState} from './index';

const FAVORITE_DEBOUNCE_MS = 300;
const FavoriteStatus = {Add: 1, Remove: 0} as const;

type FavoriteRequest = {
  offerId: string;
  isFavorite: boolean;
};

type FavoriteThunkConfig = {extra: AxiosInstance; state: RootState};

export const queueFavorite = createAction<FavoriteRequest>('favorites/queue');
export const cancelFavorite = createAction<string>('favorites/cancel');

export const fetchFavorites = createAsyncThunk<Offer[], void, FavoriteThunkConfig>(
  'favorites/fetch',
  async (_, {extra: api, signal}) => {
    const {data} = await api.get<unknown>(ApiRoute.Favorites, {signal});
    if (!isOffersResponse(data)) {
      throw new Error('Invalid favorites response');
    }

    return data;
  },
  {
    condition: (_, {getState}) => {
      const state = getState();
      const {user, favorites} = state;
      return user.authorizationStatus === 'authorized' && favorites.status !== 'loading'
        && !selectHasPendingFavorites(state);
    },
  }
);

export const changeFavorite = createAsyncThunk<Offer, FavoriteRequest, FavoriteThunkConfig>(
  'favorites/change',
  async ({offerId, isFavorite}, {extra: api, signal}) => {
    const status = isFavorite ? FavoriteStatus.Add : FavoriteStatus.Remove;
    const {data} = await api.post<unknown>(`${ApiRoute.Favorites}/${encodeURIComponent(offerId)}/${status}`, undefined, {signal});

    if (!isOffer(data) || data.id !== offerId || data.isFavorite !== isFavorite) {
      throw new Error('Invalid favorite response');
    }

    return data;
  },
  {
    condition: ({offerId}, {getState}) => {
      const {user, favorites} = getState();
      return user.authorizationStatus === 'authorized'
        && (favorites.status === 'success' || favorites.changes[offerId]?.status === 'queued')
        && favorites.changes[offerId]?.status !== 'loading';
    },
  }
);

export const toggleFavorite = (request: FavoriteRequest) =>
  (dispatch: AppDispatch, getState: () => RootState) => {
    const {offerId} = request;
    const {user, favorites} = getState();
    if (user.authorizationStatus !== 'authorized' || favorites.status !== 'success') {
      return;
    }

    const change = favorites.changes[offerId];
    if (change?.status === 'loading') {
      return;
    }
    if (change?.status === 'queued') {
      dispatch(cancelFavorite(offerId));
      return;
    }

    dispatch(queueFavorite(request));
    const queued = getState().favorites.changes[offerId];
    window.setTimeout(() => {
      // Only this queued click may submit, even after cancellation, another click or logout.
      if (queued && getState().favorites.changes[offerId] === queued) {
        void dispatch(changeFavorite(request));
      }
    }, FAVORITE_DEBOUNCE_MS);
  };
