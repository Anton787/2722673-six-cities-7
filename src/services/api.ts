import axios from 'axios';
import type {AxiosInstance} from 'axios';
import {StatusCodes} from 'http-status-codes';
import {dropToken, getToken} from './token';

const API_URL = 'https://14.design.htmlacademy.pro/six-cities';
const API_TIMEOUT = 5000;

export function createApi() {
  const api = axios.create({baseURL: API_URL, timeout: API_TIMEOUT});

  api.interceptors.request.use((config) => {
    const token = getToken();

    if (token) {
      config.headers.set('X-Token', token);
    }

    return config;
  });

  return api;
}

export function setUnauthorizedHandler(api: AxiosInstance, onUnauthorized: () => void) {
  api.interceptors.response.use(undefined, (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === StatusCodes.UNAUTHORIZED) {
      const requestToken = error.config?.headers.get('X-Token');

      if (typeof requestToken === 'string' && requestToken && requestToken === getToken()) {
        dropToken();
        onUnauthorized();
      }
    }

    return Promise.reject(error);
  });
}
