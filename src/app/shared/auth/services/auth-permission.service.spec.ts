import { AuthPermissionService } from './auth-permission.service';
import * as utils from '../utils/mapper';
import {
  PermissionResponse,
  IAuthPermissionValidationProps,
} from '../interfaces/auth-permission.interface';

describe('AuthPermissionService', () => {
  let service: AuthPermissionService;
  const mockPermissions: PermissionResponse[] = [
    {
      moduleName: 'MOD1',
      permissions: [
        { rsid: 'RES1', rsname: 'RES1', scopes: ['leer', 'modificar', 'crear', 'eliminar'] },
        { rsid: 'RES2', rsname: 'RES2', scopes: ['leer'] },
      ],
    },
    {
      moduleName: 'MOD2',
      permissions: [
        { rsid: 'RES3', rsname: 'RES3', scopes: ['leer', 'modificar'] },
      ],
    },
  ];

  beforeEach(() => {
    service = new AuthPermissionService();
    service.setInitialState(mockPermissions);
  });

  describe('setInitialState', () => {
    it('debe mapear y asignar permisos correctamente', () => {
      jest.spyOn(utils, 'mapper');
      service.setInitialState(mockPermissions);
      expect(utils.mapper).toHaveBeenCalledWith(mockPermissions);
    });
  });

  describe('get', () => {
    it('debe retornar acciones para módulo y recurso válidos', () => {
      expect(service.get('MOD1', 'RES1')).toEqual(['READ', 'UPDATE', 'CREATE', 'DELETE']);
      expect(service.get('MOD1', 'RES2')).toEqual(['READ']);
      expect(service.get('MOD2', 'RES3')).toEqual(['READ', 'UPDATE']);
    });

    it('debe lanzar error si el módulo no existe', () => {
      expect(() => service.get('NO_MOD', 'RES1')).toThrow('Module NO_MOD not found');
    });

    it('debe lanzar error si el módulo es inválido', () => {
      service['_permissions']['MOD3'] = undefined as any;
      expect(() => service.get('MOD3', 'RES1')).toThrow('Module MOD3 not found');
    });
  });

  describe('getMap', () => {
    it('debe retornar un mapa de acciones permitidas', () => {
      const map = service.getMap('MOD1', 'RES1');
      expect(map).toEqual({ READ: true, CREATE: true, UPDATE: true, DELETE: true });
    });

    it('debe retornar mapa vacío si no hay acciones', () => {
      service['_permissions']['MOD1']['RES4'] = [];
      expect(service.getMap('MOD1', 'RES4')).toEqual({});
    });
  });

  describe('validate', () => {
    it('debe retornar true si la acción está permitida', () => {
      const props: IAuthPermissionValidationProps = {
        module: 'MOD1',
        resource: 'RES1',
        action: 'READ',
      };
      expect(service.validate(props)).toBe(true);
    });

    it('debe retornar false si la acción no está permitida y no es ADMIN', () => {
      const props: IAuthPermissionValidationProps = {
        module: 'MOD2',
        resource: 'RES3',
        action: 'DELETE',
      };
      expect(service.validate(props)).toBe(false);
    });
  });

  describe('validateAdmin', () => {
    it('debe retornar false si el módulo no tiene ADMIN', () => {
      expect(service['validateAdmin']('MOD2')).toBe(false);
    });
  });
});