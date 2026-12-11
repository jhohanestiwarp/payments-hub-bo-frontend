import { HttpClientModule } from '@angular/common/http';
import { APP_INITIALIZER, NgModule } from '@angular/core';
import { OAuthModule } from 'angular-oauth2-oidc';
import { AuthUserService } from './services/auth-user.service';
import { AuthPermissionService } from './services/auth-permission.service';
import { AppConfigService } from './services/config/config.service';
import { AuthConfigService } from './services/auth.config.service';
import { BrowserConsoleService } from './services/console/console.service';
import { IEnvironment } from '../core/interfaces';

export function initializeAuthApp(
  AppConfigService: AppConfigService<IEnvironment>,
  authConfigService: AuthConfigService,
  browserConsole: BrowserConsoleService
) {
  return async () => {
    const config = await AppConfigService.getConfig();

    browserConsole.setLevels(config?.logLevels?.split(',') || ([] as any[]));

    return authConfigService.initAuth();
  };
}

@NgModule({
  imports: [HttpClientModule, OAuthModule.forRoot()],
  providers: [
    AuthConfigService,
    AuthUserService,
    BrowserConsoleService,
    AuthPermissionService,
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAuthApp,
      deps: [AppConfigService, AuthConfigService, BrowserConsoleService],
      multi: true,
    },
  ],
})
export class AuthConfigModule {}
