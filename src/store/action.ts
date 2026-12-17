import {createAction, createAsyncThunk} from '@reduxjs/toolkit';
import {isAxiosError} from 'axios';
import type {AxiosInstance} from 'axios';
import {ApiRoute} from '@/constants/api';
import {isDetailedOffer, isOffersResponse, isReview, isReviewsResponse} from '@/services/offer-validation';
import type {DetailedOffer, Offer, Review, ReviewInput} from '@/types/offer';

export const changeCity = createAction<string>('city/change');

export const fetchOffers = createAsyncThunk<Offer[], void, {extra: AxiosInstance}>(
  'offers/fetch',
  async (_, {extra: api, signal}) => {
    const {data} = await api.get<unknown>(ApiRoute.Offers, {signal});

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
  commentsUnavailable: boolean;
  nearbyUnavailable: boolean;
}

const NOT_FOUND_STATUS = 404;

type SubmitReviewData = {
  offerId: string;
  review: ReviewInput;
};

export const submitReview = createAsyncThunk<Review, SubmitReviewData, {extra: AxiosInstance}>(
  'reviews/submit',
  async ({offerId, review}, {extra: api}) => {
    const {data} = await api.post<unknown>(`${ApiRoute.Comments}/${encodeURIComponent(offerId)}`, review);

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

    const [main, nearby, reviews] = await Promise.allSettled([
      api.get<unknown>(`${ApiRoute.Offers}/${offerId}`, {signal}),
      api.get<unknown>(`${ApiRoute.Offers}/${offerId}${ApiRoute.Nearby}`, {signal}),
      api.get<unknown>(`${ApiRoute.Comments}/${offerId}`, {signal}),
    ]);

    if (main.status === 'rejected') {
      if (isAxiosError(main.reason) && main.reason.response?.status === NOT_FOUND_STATUS) {
        return rejectWithValue('not-found');
      }
      throw main.reason;
    }

    const offer = main.value.data;
    if (!isDetailedOffer(offer) || offer.id !== id) {
      throw new Error('Invalid offer details response');
    }

    const nearbyOffers = nearby.status === 'fulfilled' ? nearby.value.data : null;
    const comments = reviews.status === 'fulfilled' ? reviews.value.data : null;
    const hasNearby = isOffersResponse(nearbyOffers);
    const hasComments = isReviewsResponse(comments);

    return {
      offer,
      nearbyOffers: hasNearby ? nearbyOffers : [],
      comments: hasComments ? comments : [],
      nearbyUnavailable: !hasNearby,
      commentsUnavailable: !hasComments,
    };
  }
);
