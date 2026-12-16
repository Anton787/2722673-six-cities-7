import {createAsyncThunk} from '@reduxjs/toolkit';
import type {AxiosInstance} from 'axios';
import type {Offer} from '@/types/offer';
import {isOffer, isOffersResponse} from '@/services/offer-validation';
import type {RootState} from './index';

const FAVORITES_PATH = '/favorite';
const FavoriteStatus = {Add: 1, Remove: 0} as const;

type FavoriteRequest = {
  offerId: string;
  isFavorite: boolean;
};

type FavoriteThunkConfig = {extra: AxiosInstance; state: RootState};

export const fetchFavorites = createAsyncThunk<Offer[], void, FavoriteThunkConfig>(
  'favorites/fetch',
  async (_, {extra: api, signal}) => {
    const {data} = await api.get<unknown>(FAVORITES_PATH, {signal});
    if (!isOffersResponse(data)) {
      throw new Error('Invalid favorites response');
    }

    return data;
  },
  {
    condition: (_, {getState}) => {
      const {user, favorites} = getState();
      return user.authorizationStatus === 'authorized' && favorites.status !== 'loading'
        && !Object.values(favorites.changes).some((change) => change?.status === 'loading');
    },
  }
);

export const changeFavorite = createAsyncThunk<Offer, FavoriteRequest, FavoriteThunkConfig>(
  'favorites/change',
  async ({offerId, isFavorite}, {extra: api, signal}) => {
    const status = isFavorite ? FavoriteStatus.Add : FavoriteStatus.Remove;
    const {data} = await api.post<unknown>(`${FAVORITES_PATH}/${encodeURIComponent(offerId)}/${status}`, undefined, {signal});

    if (!isOffer(data) || data.id !== offerId || data.isFavorite !== isFavorite) {
      throw new Error('Invalid favorite response');
    }

    return data;
  },
  {
    condition: ({offerId}, {getState}) => {
      const {user, favorites} = getState();
      return user.authorizationStatus === 'authorized'
        && favorites.status === 'success'
        && favorites.changes[offerId]?.status !== 'loading';
    },
  }
);
