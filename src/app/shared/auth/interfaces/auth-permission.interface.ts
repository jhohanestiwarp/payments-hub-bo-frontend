export type IAuthPermissionItemAction = 'ITEM_READ' | 'ITEM_CREATE' | 'ITEM_DELETE' | 'ITEM_UPDATE' | 'ITEM_IMPORT';

export type IAuthPermissionAction =
  | 'READ'
  | 'CREATE'
  | 'DELETE'
  | 'UPDATE'
  | 'DOWNLOAD'
  | 'UPLOAD'
  | 'IMPORT'
  | 'EXPORT'
  | 'AUTOASSIGN'
  | 'REASSIGN'
  | 'RESOLVE'
  | 'EXECUTE'
  | IAuthPermissionItemAction;

export interface IAuthUserPermissions {
  [module: string]: {
    [resource: string]: IAuthPermissionAction[];
  };
}

export type IAuthPermissionValidationProps = {
  module: string;
  resource: string;
  action: IAuthPermissionAction;
};

export interface IPermissionManager {
  get(module: string, resource: string): IAuthPermissionAction[];
  validate(validationOption: IAuthPermissionValidationProps): boolean;
}

export type PermissionResponse = {
  moduleName: string;
  permissions: Resource[];
};

export type Resource = {
  rsid: string;
  rsname: string;
  scopes?: string[];
};
