export type SessionStatus = 'LOGGING' | 'LOGGED' | 'LOADING' | 'LOGGEDOUT' | 'REFRESH' | 'NOT_AUTHORIZED';

export interface IAuthUser {
  fullName: string;
  names: string;
  lastNames: string;
  email: string;
  username: string;
  roles: string[];
  sessionState: string;
  jobTitle?: string;
  dao?: string;
  idCard?: string;
  sessionStatus?: SessionStatus;
  currentID: string;
}

export interface IAuthTokens {
  accessToken: string;
  refreshToken: string;
  idToken: string;
}

export type IAuthState = {
  userInfo: Partial<IAuthUser>;
  tokens: IAuthTokens;
};
