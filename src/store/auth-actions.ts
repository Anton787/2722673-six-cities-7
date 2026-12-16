import {createAction, createAsyncThunk} from '@reduxjs/toolkit';
import {isAxiosError} from 'axios';
import type {AxiosInstance} from 'axios';
import {StatusCodes} from 'http-status-codes';
import type {Credentials, User} from '@/types/auth';
import {dropToken, getToken, saveToken} from '@/services/token';

const LOGIN_PATH = '/login';
const LOGOUT_PATH = '/logout';
const INVALID_CREDENTIALS_MESSAGE = 'Check your email and password. Use at least one letter and one number.';
const LOGIN_ERROR_MESSAGE = 'Could not sign in. Please try again.';
const LOGOUT_ERROR_MESSAGE = 'Could not sign out. Please try again.';

type AuthThunkConfig = {extra: AxiosInstance; rejectValue: string};

export const resetAuthorization = createAction('auth/resetAuthorization');

function readAuthInfo(data: unknown): User & {token: string} {
  if (
    typeof data !== 'object' || data === null
    || !('email' in data) || typeof data.email !== 'string'
    || !('name' in data) || typeof data.name !== 'string'
    || !('avatarUrl' in data) || typeof data.avatarUrl !== 'string'
    || !('isPro' in data) || typeof data.isPro !== 'boolean'
    || !('token' in data) || typeof data.token !== 'string' || !data.token.trim()
  ) {
    throw new Error('Invalid authentication response');
  }

  return {email: data.email, name: data.name, avatarUrl: data.avatarUrl, isPro: data.isPro, token: data.token};
}

export const checkAuth = createAsyncThunk<User, void, AuthThunkConfig>(
  'auth/check',
  async (_, {extra: api, rejectWithValue}) => {
    try {
      const {data} = await api.get<unknown>(LOGIN_PATH);
      const {token, ...user} = readAuthInfo(data);
      saveToken(token);
      return user;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === StatusCodes.UNAUTHORIZED) {
        throw error;
      }
      return rejectWithValue('Could not check your session. Please try again.');
    }
  }
);

export const login = createAsyncThunk<User, Credentials, AuthThunkConfig>(
  'auth/login',
  async (credentials, {extra: api, rejectWithValue}) => {
    try {
      const {data} = await api.post<unknown>(LOGIN_PATH, credentials);
      const {token, ...user} = readAuthInfo(data);
      saveToken(token);
      return user;
    } catch (error) {
      const isBadRequest = isAxiosError(error) && error.response?.status === StatusCodes.BAD_REQUEST;
      return rejectWithValue(isBadRequest ? INVALID_CREDENTIALS_MESSAGE : LOGIN_ERROR_MESSAGE);
    }
  }
);

export const logout = createAsyncThunk<boolean, void, AuthThunkConfig>(
  'auth/logout',
  async (_, {extra: api, rejectWithValue}) => {
    const token = getToken();

    try {
      await api.delete(LOGOUT_PATH);
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== StatusCodes.UNAUTHORIZED) {
        return rejectWithValue(LOGOUT_ERROR_MESSAGE);
      }
    }

    const currentToken = getToken();
    if (currentToken && currentToken !== token) {
      return false;
    }

    dropToken();
    return true;
  }
);
