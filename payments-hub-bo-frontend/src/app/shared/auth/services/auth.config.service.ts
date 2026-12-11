import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthConfig, NullValidationHandler, OAuthService } from 'angular-oauth2-oidc';
import { filter } from 'rxjs/operators';
import { IEnvironment } from '../../core/interfaces';
import { AuthUserService } from '../services/auth-user.service';
import { AppConfigService } from './config/config.service';
import { BrowserConsoleService } from './console/console.service';

@Injectable()
export class AuthConfigService {
  private refreshProcessId?: any;
  constructor(
    private readonly oauthService: OAuthService,
    private readonly console: BrowserConsoleService,
    private readonly configService: AppConfigService<IEnvironment>,
    private readonly authUserService: AuthUserService,
    private router: Router
  ) {}

  async initAuth(): Promise<any> {
    const config = await this.configService.getConfig();

    if (!config) throw new Error('Unable to load configuration for this environment');

    const { refreshInterval, ...keycloak } = config.sso;

    const authConfig: AuthConfig = {
      ...keycloak,
      redirectUri: keycloak.redirectUri || window.location.protocol + '//' + window.location.host,
    };

    this.oauthService.configure(authConfig);
    this.oauthService.setStorage(sessionStorage);

    this.oauthService.tokenValidationHandler = new NullValidationHandler();

    // subscribe to token events
    this.oauthService.events
      .pipe(
        filter((e: any) => {
          return e.type === 'token_received';
        })
      )
      .subscribe((e) => {
        this.handleNewToken();
      });

    this.oauthService.events.pipe(filter((e) => e.type === 'session_terminated')).subscribe((e) => {
      this.console.debug('Your session has been terminated!');
    });

    this.oauthService.events
      .pipe(
        filter((e: any) => {
          return e.type === 'token_refresh_error';
        })
      )
      .subscribe((event) => {
        if (this.refreshProcessId) clearInterval(this.refreshProcessId);
        this.console.error(event);
        this.oauthService.revokeTokenAndLogout();
        this.oauthService.logOut();
      });
    // continue initializing app or redirect to login-page
    const isLoggedIn = await this.oauthService.loadDiscoveryDocumentAndLogin();

    if (isLoggedIn) {
      this.oauthService.setupAutomaticSilentRefresh();

      await this.oauthService.refreshToken();

      this.refreshProcessId = setInterval(() => {
        this.oauthService.refreshToken();
      }, Number(refreshInterval));

      try {
        this.saveSessionOnStore();
      } catch (e: any) {
        this.router.navigate(['/error'], {
          queryParams: {
            reason: e.message,
            action: 'logout',
          },
        });
      }
    } else {
      if (this.refreshProcessId) clearInterval(this.refreshProcessId);
      this.oauthService.initLoginFlow();
      throw new Error();
    }
  }

  private saveSessionOnStore(status?: 'REFRESH') {
    const claims: any = this.oauthService.getIdentityClaims();

    /*
    Esta validacion sera aplicada cuando se integre realmente con keycloak

    if (!claims.idCard) {
      this.authUserService.setUserOnSession({
        sessionStatus: 'NOT_AUTHORIZED',
      });
      throw new Error('No es posible iniciar sesion con este usuario');
    }
    */

    this.authUserService.registerTokens({
      accessToken: this.oauthService.getAccessToken(),
      refreshToken: this.oauthService.getRefreshToken(),
      idToken: this.oauthService.getIdToken(),
    });

    this.authUserService.setUserOnSession({
      email: claims.email,
      fullName: claims.name,
      lastNames: claims.family_name,
      names: claims.given_name,
      roles: claims.realm_access?.roles,
      username: claims.preferred_username,
      sessionState: claims.session_state,
      jobTitle: claims.jobTitle,
      idCard: claims.idCard,
      dao: claims.daoCode,
      sessionStatus: status, // Define el status (condicion) de la sesion para añadir o refrescar los datos del usuario
    });
  }

  private handleNewToken() {
    this.saveSessionOnStore('REFRESH');
  }
}
