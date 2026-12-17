import {createAction, createAsyncThunk} from '@reduxjs/toolkit';
import {isAxiosError} from 'axios';
import {StatusCodes} from 'http-status-codes';
import type {AxiosInstance} from 'axios';
import {ApiRoute} from '@/constants/api';
import {dropToken, getToken, saveToken} from '@/services/token';
import type {Credentials, User} from '@/types/auth';

const AuthErrorMessage = {
  InvalidCredentials: 'Check your email and password. Use at least one letter and one number.',
  Login: 'Could not sign in. Please try again.',
  Logout: 'Could not sign out. Please try again.',
  Session: 'Could not check your session. Please try again.',
} as const;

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
      const {data} = await api.get<unknown>(ApiRoute.Login);
      const {token, ...user} = readAuthInfo(data);
      saveToken(token);
      return user;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === StatusCodes.UNAUTHORIZED) {
        throw error;
      }
      return rejectWithValue(AuthErrorMessage.Session);
    }
  }
);

export const login = createAsyncThunk<User, Credentials, AuthThunkConfig>(
  'auth/login',
  async (credentials, {extra: api, rejectWithValue}) => {
    try {
      const {data} = await api.post<unknown>(ApiRoute.Login, credentials);
      const {token, ...user} = readAuthInfo(data);
      saveToken(token);
      return user;
    } catch (error) {
      const isBadRequest = isAxiosError(error) && error.response?.status === StatusCodes.BAD_REQUEST;
      return rejectWithValue(isBadRequest ? AuthErrorMessage.InvalidCredentials : AuthErrorMessage.Login);
    }
  }
);

export const logout = createAsyncThunk<boolean, void, AuthThunkConfig>(
  'auth/logout',
  async (_, {extra: api, rejectWithValue}) => {
    const token = getToken();

    try {
      await api.delete(ApiRoute.Logout);
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== StatusCodes.UNAUTHORIZED) {
        return rejectWithValue(AuthErrorMessage.Logout);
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
