import {createSelector} from '@reduxjs/toolkit';
import {MAX_NEARBY_OFFERS_COUNT} from '@/constants/offer';
import type {RootState} from './index';

export const selectCity = (state: RootState) => state.offers.city;
export const selectOffers = (state: RootState) => state.offers.offers;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city.name === city)
);

export const selectOffersStatus = (state: RootState) => state.offers.offersStatus;
export const selectOfferDetails = (state: RootState) => state.offer.details;

export const selectDisplayedNearbyOffers = createSelector(
  [
    (state: RootState) => state.offer.details?.data?.nearbyOffers,
    (state: RootState) => state.offer.details?.id,
  ],
  (nearbyOffers, id) => (nearbyOffers ?? [])
    .filter((offer) => offer.id !== id)
    .slice(0, MAX_NEARBY_OFFERS_COUNT)
);

export const selectFavoriteOffers = (state: RootState) => state.favorites.offers;
export const selectFavoritesStatus = (state: RootState) => state.favorites.status;
export const selectFavoriteChange = (state: RootState, offerId: string) => state.favorites.changes[offerId]?.status;

export const selectFavoriteIds = createSelector(
  [selectFavoriteOffers, (state: RootState) => state.favorites.changes],
  (offers, changes) => {
    const ids = new Set(offers.map(({id}) => id));
    Object.entries(changes).forEach(([id, change]) => {
      if (change?.status === 'queued' || change?.status === 'loading') {
        if (change.isFavorite) {
          ids.add(id);
        } else {
          ids.delete(id);
        }
      }
    });
    return ids;
  }
);

export const selectFavoritesCount = createSelector(
  [selectFavoriteIds],
  (ids) => ids.size
);

export const selectAuthorizationStatus = (state: RootState) => state.user.authorizationStatus;
export const selectUser = (state: RootState) => state.user.user;

export const selectIsSigningIn = (state: RootState) => state.user.isSigningIn;
export const selectIsSigningOut = (state: RootState) => state.user.isSigningOut;
export const selectLoginError = (state: RootState) => state.user.loginError;
export const selectLogoutError = (state: RootState) => state.user.logoutError;

export const selectSessionError = (state: RootState) => state.user.sessionError;
export const selectHasPendingFavorites = (state: RootState) =>
  Object.values(state.favorites.changes).some((change) => change?.status === 'queued' || change?.status === 'loading');

export const selectShouldFetchFavorites = (state: RootState) =>
  state.user.authorizationStatus === 'authorized' && state.favorites.status === 'idle'
  && !selectHasPendingFavorites(state);
