import {configureStore} from '@reduxjs/toolkit';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {reducer} from '@/store/reducer';
import type {User} from '@/types/auth';
import type {DetailedOffer, Location, Offer, Review} from '@/types/offer';

const LOCATION: Location = {
  latitude: 48.85,
  longitude: 2.35,
  zoom: 12,
};

export const TEST_USER: User = {
  name: 'Alice',
  email: 'alice@example.test',
  avatarUrl: '/user.jpg',
  isPro: false,
};

export const TEST_OFFER: Offer = {
  id: 'one',
  title: 'Paris studio',
  location: LOCATION,
  city: {
    name: 'Paris',
    location: LOCATION,
  },
  type: 'room',
  previewImage: '/room.jpg',
  isPremium: true,
  isFavorite: false,
  rating: 4.7,
  price: 99,
};

export const TEST_DETAILS: DetailedOffer = {
  ...TEST_OFFER,
  host: TEST_USER,
  images: Array.from({length: 8}, (_, index) => `/photo-${index}.jpg`),
  bedrooms: 1,
  maxAdults: 1,
  goods: ['Kitchen'],
  description: 'Near the river',
};

export const TEST_REVIEW: Review = {
  id: 'review',
  user: TEST_USER,
  rating: 5,
  comment: 'Great'.repeat(10),
  date: '2025-01-15T12:00:00Z',
};

export function createTestStore() {
  const api = axios.create();
  const mock = new MockAdapter(api);
  const store = configureStore({
    reducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
      thunk: {extraArgument: api},
    }),
  });

  return {store, mock};
}
