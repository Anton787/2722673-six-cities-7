import {createReducer} from '@reduxjs/toolkit';
import type {AuthorizationStatus, User} from '@/types/auth';
import {checkAuth, login, logout, resetAuthorization} from './auth-actions';

interface UserState {
  authorizationStatus: AuthorizationStatus;
  user: User | null;
  isSigningIn: boolean;
  isSigningOut: boolean;
  loginError: string | null;
  logoutError: string | null;
}

const initialState: UserState = {
  authorizationStatus: 'unknown',
  user: null,
  isSigningIn: false,
  isSigningOut: false,
  loginError: null,
  logoutError: null,
};

export const user = createReducer(initialState, (builder) => {
  builder
    .addCase(resetAuthorization, (state) => {
      state.authorizationStatus = 'unauthorized';
      state.user = null;
    })
    .addCase(checkAuth.fulfilled, (state, {payload}) => {
      state.authorizationStatus = 'authorized';
      state.user = payload;
    })
    .addCase(checkAuth.rejected, (state) => {
      state.authorizationStatus = 'unauthorized';
      state.user = null;
    })
    .addCase(login.pending, (state) => {
      state.isSigningIn = true;
      state.loginError = null;
    })
    .addCase(login.fulfilled, (state, {payload}) => {
      state.authorizationStatus = 'authorized';
      state.user = payload;
      state.isSigningIn = false;
      state.logoutError = null;
    })
    .addCase(login.rejected, (state, {payload}) => {
      state.isSigningIn = false;
      state.loginError = payload ?? null;
    })
    .addCase(logout.pending, (state) => {
      state.isSigningOut = true;
      state.logoutError = null;
    })
    .addCase(logout.fulfilled, (state, {payload}) => {
      state.isSigningOut = false;
      if (payload) {
        state.authorizationStatus = 'unauthorized';
        state.user = null;
      }
    })
    .addCase(logout.rejected, (state, {payload}) => {
      state.isSigningOut = false;
      state.logoutError = payload ?? null;
    });
});
