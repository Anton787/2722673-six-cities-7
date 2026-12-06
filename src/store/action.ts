import {createAction, createAsyncThunk} from '@reduxjs/toolkit';
import {isAxiosError} from 'axios';
import type {AxiosInstance} from 'axios';
import type {DetailedOffer, Offer, Review, ReviewInput} from '@/types/offer';
import {isDetailedOffer, isOffersResponse, isReview, isReviewsResponse} from '@/services/offer-validation';

export const changeCity = createAction<string>('city/change');

export const fetchOffers = createAsyncThunk<Offer[], void, {extra: AxiosInstance}>(
  'offers/fetch',
  async (_, {extra: api, signal}) => {
    const {data} = await api.get<unknown>('/offers', {signal});

    if (!isOffersResponse(data)) {
      throw new Error('Invalid offers response');
    }

    return data;
  }
);

export interface OfferDetails {
  offer: DetailedOffer;
  nearbyOffers: Offer[];
  comments: Review[];
}

const NOT_FOUND_STATUS = 404;

type SubmitReviewData = {
  offerId: string;
  review: ReviewInput;
};

export const submitReview = createAsyncThunk<Review, SubmitReviewData, {extra: AxiosInstance}>(
  'reviews/submit',
  async ({offerId, review}, {extra: api}) => {
    const {data} = await api.post<unknown>(`/comments/${encodeURIComponent(offerId)}`, review);

    if (!isReview(data)) {
      throw new Error('Invalid review response');
    }

    return data;
  }
);

export const fetchOfferDetails = createAsyncThunk<OfferDetails, string, {extra: AxiosInstance; rejectValue: 'not-found'}>(
  'offer/fetchDetails',
  async (id, {extra: api, signal, rejectWithValue}) => {
    const offerId = encodeURIComponent(id);

    try {
      const [{data: offer}, {data: nearbyOffers}, {data: comments}] = await Promise.all([
        api.get<unknown>(`/offers/${offerId}`, {signal}),
        api.get<unknown>(`/offers/${offerId}/nearby`, {signal}),
        api.get<unknown>(`/comments/${offerId}`, {signal}),
      ]);

      if (!isDetailedOffer(offer) || offer.id !== id) {
        throw new Error('Invalid offer details response');
      }

      if (!isOffersResponse(nearbyOffers)) {
        throw new Error('Invalid nearby offers response');
      }

      if (!isReviewsResponse(comments)) {
        throw new Error('Invalid reviews response');
      }

      return {offer, nearbyOffers, comments};
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === NOT_FOUND_STATUS) {
        return rejectWithValue('not-found');
      }
      throw error;
    }
  }
);
