export type AuthorizationStatus = 'unknown' | 'authorized' | 'unauthorized';

export type User = {
  email: string;
  name: string;
  avatarUrl: string;
  isPro: boolean;
};

export type Credentials = {
  email: string;
  password: string;
};
