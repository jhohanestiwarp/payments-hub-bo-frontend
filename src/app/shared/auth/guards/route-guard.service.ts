import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
} from '@angular/router';
import { IAuthPermissionValidationProps } from '../interfaces/auth-permission.interface';
import { AuthUserService } from '../services/auth-user.service';

@Injectable()
export class RouteGuard {
  constructor(
    private authUserSevice: AuthUserService,
    private router: Router
  ) {}

  async isAuthorized(validation: IAuthPermissionValidationProps): Promise<boolean> {
    try {
      await this.authUserSevice.loadPermissions();
      return this.authUserSevice.permission.validate(validation);
    } catch (e) {
      return false;
    }
  }

  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const validation = route.data as IAuthPermissionValidationProps;
    const isAuthorized = await this.isAuthorized(validation);
    if (isAuthorized) {
      return true;
    }

    // Redireccionar cuando la ruta no sea encontrada
    return this.router.parseUrl('/unauthorized');
  }
}
