import {afterEach, expect, it} from 'vitest';
import {checkAuth, login, logout} from '@/store/auth-actions';
import {dropToken, getToken, saveToken} from '@/services/token';
import {createTestStore, TEST_USER} from '@/tests/test-utils';

afterEach(dropToken);

it('rejects a login response with a blank token', async () => {
  const {store, mock} = createTestStore();
  mock.onPost('/login').reply(200, {...TEST_USER, token: ' '});
  const result = await store.dispatch(login({email: TEST_USER.email, password: 'a1'}));
  expect(login.rejected.match(result)).toBe(true);
  expect(getToken()).toBeNull();
  expect(store.getState().user.user).toBeNull();
});

it('keeps the active session after a server error on logout', async () => {
  const {store, mock} = createTestStore();
  mock.onGet('/login').reply(200, {...TEST_USER, token: 'active'});
  mock.onDelete('/logout').reply(500);
  await store.dispatch(checkAuth());
  const result = await store.dispatch(logout());
  expect(logout.rejected.match(result)).toBe(true);
  expect(getToken()).toBe('active');
  expect(store.getState().user.authorizationStatus).toBe('authorized');
});

it('preserves a new session when an earlier logout finishes', async () => {
  const {store, mock} = createTestStore();
  saveToken('old');
  mock.onDelete('/logout').reply(() => {
    saveToken('new');
    return [204];
  });
  const result = await store.dispatch(logout());
  expect(result.payload).toBe(false);
  expect(getToken()).toBe('new');
});
