import { Injectable } from '@angular/core';
import {
  IAuthPermissionAction,
  IAuthPermissionValidationProps,
  IAuthUserPermissions,
  IPermissionManager,
  PermissionResponse,
} from '../interfaces/auth-permission.interface';
import { mapper } from '../utils/mapper';

@Injectable()
export class AuthPermissionService implements IPermissionManager {
  private _permissions: IAuthUserPermissions = {};

  setInitialState(permission: PermissionResponse[]) {
    this._permissions = mapper(permission);
  }

  get(module: string, resource: string): IAuthPermissionAction[] {
    const _module = this._permissions[module];
    if (!_module || typeof _module !== 'object') {
      throw new Error(`Module ${module} not found`);
    }
    return this._permissions[module][resource];
  }
  getMap(module: string, resource: string): Record<IAuthPermissionAction, boolean> {
    const map = this.get(module, resource).reduce(
      (p, c) => Object.assign(p, { [c]: true }),
      {} as Record<IAuthPermissionAction, boolean>
    );
    return map;
  }

  validate(validationOption: IAuthPermissionValidationProps) {
    const { module, resource, action } = validationOption;
    const actionsAllowed = this.get(module, resource);
    return (actionsAllowed && actionsAllowed.includes(action)) || this.validateAdmin(module);
  }

  private validateAdmin(module: string): boolean {
    return !!this._permissions[module]['ADMIN'];
  }
}
