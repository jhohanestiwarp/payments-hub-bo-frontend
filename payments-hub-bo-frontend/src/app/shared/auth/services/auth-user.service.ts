import { Injectable } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { IAuthState, IAuthTokens, IAuthUser } from '../interfaces/auth-user.interface';
import { AuthPermissionService } from './auth-permission.service';

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ApiRoutes } from '../../api-routes';
import { IEnvironment } from '../../core/interfaces';
import { TweetNaclHelper } from '../../helper/encryptor-helper';
import { PermissionResponse } from '../interfaces/auth-permission.interface';
import { AppConfigService } from './config/config.service';

const initialState: IAuthState = {
  userInfo: {
    sessionState: 'LOGGEDOUT',
  },
  tokens: {
    accessToken: '',
    idToken: '',
    refreshToken: '',
  },
};

@Injectable()
export class AuthUserService {
  /**
   * state representa el estado actual del usuario loggeado
   */
  private currentState: BehaviorSubject<IAuthState> = new BehaviorSubject(initialState);
  private apiUrl: string = '';
  private permissions: PermissionResponse[] = [];
  private noEncrypt: boolean = false;

  constructor(
    public permission: AuthPermissionService,
    private oauthConfig: OAuthService,
    private http: HttpClient,
    private readonly configService: AppConfigService<IEnvironment>,
    private readonly tweetNaclHelper: TweetNaclHelper,
  ) {
    this.getConfig();
  }

  async getConfig(): Promise<any> {
    const config = await this.configService.getConfig();
    this.apiUrl = config ? config.api : '';
    this.noEncrypt = config ? config.noEncrypt : false;
  }

  logout() {
    window.sessionStorage.removeItem('listResource');
    this.oauthConfig.logOut();
  }

  loadPermissionRequest?: Promise<any>;
  async loadPermissions() {
    const that = this;
    if (!this.loadPermissionRequest) {
      this.loadPermissionRequest = that.getPermission();
      // this.loadPermissionRequest = mockResponse(this.tweetNaclHelper);
    }
    that.permissions = await that.loadPermissionRequest;
    that.permission.setInitialState(that.permissions);
  }

  getUserInfo() {
    return this.currentState.asObservable().pipe(map((state) => state?.userInfo));
  }

  setUserOnSession(userSession: Partial<IAuthUser>) {
    const currentValue = this.currentState.getValue();
    this.currentState.next({
      ...currentValue,
      userInfo: { ...currentValue.userInfo, ...userSession },
    });
  }

  registerTokens(userTokens: IAuthTokens) {
    const currentValue = this.currentState.getValue();
    this.currentState.next({ ...currentValue, ...userTokens });
    this.loadPermissions();
  }

  getAuthSessionState() {
    const observable = this.currentState
      .pipe(map((state) => state?.userInfo))
      .pipe(map((userInfo) => userInfo?.sessionStatus))
      .pipe(take(1));
    return firstValueFrom(observable);
  }

  async getPermission(): Promise<PermissionResponse[]> {
    const handleError = (error: any, reject: (reason?: any) => void) => {
      this.loadPermissionRequest = undefined;
      reject(error);
    };
    let menu = window.sessionStorage.getItem('listResource');
    if (menu) {
      return new Promise((resolve, reject) => {
        try {
          const menuItem = !menu ? '' : menu;
          const permissions = this.tweetNaclHelper.decrypt(menuItem);
          resolve(permissions);
        } catch (error) {
          handleError(error, reject);
        }
      });
    }

    return new Promise((resolve, reject) => {
      try {
        const url = `${this.apiUrl}/${ApiRoutes.user.permissions}`;
        const authorization = `bearer ${window.sessionStorage.getItem('access_token') || ''}`;
        const headers = new HttpHeaders({ authorization, 'Access-Control-Allow-Origin': '*' });
        this.http.get(url, { headers }).subscribe({
          next: (resp: any) => {
            const permissions: PermissionResponse[] = this.noEncrypt
              ? resp.data
              : this.tweetNaclHelper.decrypt(resp.data);
            const listResource: string = this.noEncrypt
              ? this.tweetNaclHelper.encrypt(permissions)
              : resp.data;
            window.sessionStorage.setItem('listResource', listResource);
            resolve(permissions);
          },
          error: (error) => handleError(error, reject),
        });
      } catch (error) {
        handleError(error, reject);
      }
    });
  }
}

async function mockResponse(tweetNaclHelper: TweetNaclHelper): Promise<PermissionResponse[]> {
  return new Promise<PermissionResponse[]>((resolve) => {
    setTimeout(() => {
      const permissions: PermissionResponse[] = [
        {
          moduleName: 'modulo-expediente',
          permissions: [
            {
              rsid: '34025edd-0b78-41d7-83dc-8b41365591ff',
              rsname: 'datos_sensibles',
              scopes: ['leer', 'modificar', 'crear'],
            },
            {
              rsid: 'a96ce026-983f-499f-981b-3de9151c9793',
              rsname: 'Default Resource',
            },
            {
              rsid: 'ef5ea694-5328-43c1-945f-8064aaf83a0f',
              rsname: 'reprecio_persona_nueva_solicitud',
              scopes: ['leer', 'modificar', 'crear'],
            },
          ],
        },
        {
          moduleName: 'payments-hub-api',
          permissions: [
            {
              rsid: '10ff78f6-183e-4bf6-b807-df258343567a',
              rsname: 'beneficiaries',
              scopes: ['leer', 'eliminar', 'modificar', 'crear'],
            },
            {
              rsid: 'f5b3bf0f-5d86-43d1-aca6-695027d675e7',
              rsname: 'billers',
              scopes: ['leer', 'eliminar', 'modificar', 'crear'],
            },
            {
              rsid: 'f3d9757f-98e4-4bfd-9886-7167449296cf',
              rsname: 'categories',
              scopes: ['leer', 'eliminar', 'modificar', 'crear'],
            },
            {
              rsid: 'f3d9757f-98e4-4bfd-9886-7167449296cf',
              rsname: 'providers',
              scopes: ['leer', 'eliminar', 'modificar', 'crear'],
            },
            {
              rsid: 'e3b7c8a2-4f6d-4b7a-9e3a-2f8c7d1a5b6e',
              rsname: 'payment_logs',
              scopes: ['leer'],
            },
          ],
        },
      ];
      const listResource = tweetNaclHelper.encrypt(permissions);
      window.sessionStorage.setItem('listResource', listResource);
      resolve(permissions);
    }, 5000);
  });
}
