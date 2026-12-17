import MockAdapter from 'axios-mock-adapter';
import {afterEach, expect, it, vi} from 'vitest';
import {createApi, setUnauthorizedHandler} from '@/services/api';
import {dropToken, getToken, saveToken} from '@/services/token';

afterEach(dropToken);

it('sends X-Token only when a session exists', async () => {
  const api = createApi();
  const mock = new MockAdapter(api);
  mock.onGet('/offers').reply(200, []);
  await api.get('/offers');
  saveToken('session');
  await api.get('/offers');
  expect(mock.history.get[0].headers?.['X-Token']).toBeUndefined();
  expect(mock.history.get[1].headers?.['X-Token']).toBe('session');
});

it('clears an expired session and notifies the app on 401', async () => {
  const api = createApi();
  const mock = new MockAdapter(api);
  const onUnauthorized = vi.fn();
  setUnauthorizedHandler(api, onUnauthorized);
  saveToken('expired');
  mock.onGet('/login').reply(401);
  await expect(api.get('/login')).rejects.toMatchObject({response: {status: 401}});
  expect(getToken()).toBeNull();
  expect(onUnauthorized).toHaveBeenCalledOnce();
});

it('preserves a newer session when a previous request returns 401', async () => {
  const api = createApi();
  const mock = new MockAdapter(api);
  const onUnauthorized = vi.fn();
  setUnauthorizedHandler(api, onUnauthorized);
  saveToken('old');
  mock.onGet('/login').reply(() => {
    saveToken('new');
    return [401];
  });
  await expect(api.get('/login')).rejects.toMatchObject({response: {status: 401}});
  expect(getToken()).toBe('new');
  expect(onUnauthorized).not.toHaveBeenCalled();
});
