import {expect, it} from 'vitest';
import {createTestStore, TEST_USER} from '@/tests/test-utils';
import {checkAuth, login, logout} from '@/store/auth-actions';

it('records a failed session check and clears the error on retry', () => {
  const {store} = createTestStore();
  store.dispatch(checkAuth.rejected(null, 'session', undefined, 'Unavailable'));
  expect(store.getState().user).toMatchObject({
    sessionError: 'Unavailable',
    authorizationStatus: 'unauthorized',
  });
  store.dispatch(checkAuth.pending('retry', undefined));
  expect(store.getState().user).toMatchObject({
    sessionError: null,
    authorizationStatus: 'unknown',
  });
});

it('handles login failure, successful retry and logout without accessing token storage', () => {
  const {store} = createTestStore();
  const credentials = {email: TEST_USER.email, password: 'abc123'};
  store.dispatch(login.pending('login', credentials));
  expect(store.getState().user.isSigningIn).toBe(true);
  store.dispatch(login.rejected(null, 'login', credentials, 'Invalid credentials'));
  expect(store.getState().user).toMatchObject({
    isSigningIn: false,
    loginError: 'Invalid credentials',
  });
  store.dispatch(login.pending('retry', credentials));
  store.dispatch(login.fulfilled(TEST_USER, 'retry', credentials));
  expect(store.getState().user).toMatchObject({
    authorizationStatus: 'authorized',
    user: TEST_USER,
    loginError: null,
  });
  store.dispatch(logout.pending('logout', undefined));
  expect(store.getState().user.isSigningOut).toBe(true);
  store.dispatch(logout.rejected(null, 'logout', undefined, 'Unavailable'));
  expect(store.getState().user).toMatchObject({
    user: TEST_USER,
    logoutError: 'Unavailable',
    isSigningOut: false,
  });
  store.dispatch(logout.pending('retry', undefined));
  store.dispatch(logout.fulfilled(true, 'retry', undefined));
  expect(store.getState().user).toMatchObject({
    authorizationStatus: 'unauthorized',
    user: null,
    logoutError: null,
  });
});
