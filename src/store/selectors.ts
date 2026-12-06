import {createSelector} from '@reduxjs/toolkit';
import type {RootState} from './index';

export const selectCity = (state: RootState) => state.offers.city;
export const selectOffers = (state: RootState) => state.offers.offers;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city.name === city)
);

export const selectOffersStatus = (state: RootState) => state.offers.offersStatus;
export const selectOfferDetails = (state: RootState) => state.offers.details;

export const selectFavoriteOffers = createSelector(
  [selectOffers],
  (offers) => offers.filter((offer) => offer.isFavorite)
);

export const selectAuthorizationStatus = (state: RootState) => state.user.authorizationStatus;
export const selectUser = (state: RootState) => state.user.user;

export const selectIsSigningIn = (state: RootState) => state.user.isSigningIn;
export const selectIsSigningOut = (state: RootState) => state.user.isSigningOut;
export const selectLoginError = (state: RootState) => state.user.loginError;
export const selectLogoutError = (state: RootState) => state.user.logoutError;
