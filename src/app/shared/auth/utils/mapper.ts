import {
  IAuthPermissionAction,
  IAuthUserPermissions,
  PermissionResponse,
} from '../interfaces/auth-permission.interface';

export function mapper(permissions: PermissionResponse[]): IAuthUserPermissions {
  const store: IAuthUserPermissions = {};

  for (const mod of permissions) {
    const module = extractModuleName(mod.moduleName);
    // validar si es admin

    const isAdmin = validateIfIsAdmin(module, mod);

    store[module] = {};

    // Si es admin aplicamos permitimos todas las operaciones en los permisos del modulo
    if (isAdmin) {
      allowAllPermissions(store, module);
      continue;
    }

    for (const rsc of mod.permissions) {
      const resource = extractResource(rsc.rsname);

      if (!resource) continue;

      store[module][resource] = rsc.scopes?.map(extractOperation) || [];
    }
  }

  return store;
}

function validateIfIsAdmin(name: string, module: PermissionResponse) {
  return module?.permissions?.some((rsc: any) => {
    return extractModuleName(rsc.rsname) === name && typeof rsc.scopes != 'undefined' && rsc.scopes.includes('admin');
  });
}

function allowAllPermissions(store: any, module: string) {
  store[module] = { ADMIN: true };
  return store;
}
function extractModuleName(name: string) {
  if (/^modulo(-|_)(.*)/i.test(name)) {
    const [, , module] = /modulo(-|_)(.*)/i.exec(name) || [];
    return module?.toUpperCase();
  } else {
    return name?.toUpperCase();
  }
}
function extractResource(name: string) {
  const resource = name.match(/^([\w\-]+)/);
  return resource ? resource[0].toLocaleUpperCase() : null;
}

function extractOperation(op: string) {
  return mapOperation.get(op) as IAuthPermissionAction;
}

var mapOperation = new Map<string, IAuthPermissionAction>([
  ['leer', 'READ'],
  ['crear', 'CREATE'],
  ['modificar', 'UPDATE'],
  ['eliminar', 'DELETE'],
  ['import', 'IMPORT'],
  ['export', 'EXPORT'],
  ['download', 'DOWNLOAD'],
  ['upload', 'UPLOAD'],
  ['autoasignar', 'AUTOASSIGN'],
  ['reasignar', 'REASSIGN'],
  ['resolver', 'RESOLVE'],
  ['ejecutar', 'EXECUTE'],
  ['item_leer', 'ITEM_READ'],
  ['item_crear', 'ITEM_CREATE'],
  ['item_modificar', 'ITEM_UPDATE'],
  ['item_eliminar', 'ITEM_DELETE'],
  ['item_import', 'ITEM_IMPORT'],
]);
