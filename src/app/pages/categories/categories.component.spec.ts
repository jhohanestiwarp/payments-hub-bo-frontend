import { FormBuilder } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { AuthPermissionService } from '../../shared/auth/services/auth-permission.service';
import { MODULE_NAME } from '../../shared/constants';
import { ResourceNames } from '../../shared/enums';
import { BaseComponent } from '../../shared/components/base.component';
import { CategoriesComponent } from './categories.component';
import { CategoriesService, Category } from '../../shared/service/categories.service';

type EntityService = CategoriesService;
type EntityComponentType = CategoriesComponent;
const EntityComponentClass = CategoriesComponent;
const RESOURCE_NAME = ResourceNames.CATEGORIES;
describe(EntityComponentClass.name, () => {
  const message: jest.Mocked<NzMessageService> = {
    success: jest.fn(),
    error: jest.fn(),
  } as any;
  const modal: jest.Mocked<NzModalService> = {
    confirm: jest.fn(),
  } as any;
  const formBuilder: jest.Mocked<FormBuilder> = {
    group: jest.fn(),
  } as any;

  const userPermissions = [{
    moduleName: MODULE_NAME,
    permissions: [
      { rsid: RESOURCE_NAME, rsname: RESOURCE_NAME, scopes: ['leer', 'eliminar', 'modificar', 'crear'], },
    ],
  }];
  const authUserService: jest.Mocked<AuthUserService> = {
    permission: new AuthPermissionService(),
  } as jest.Mocked<AuthUserService>;
  authUserService.permission.setInitialState(userPermissions);

  const service: jest.Mocked<EntityService> = {
    getPage: jest.fn(),
    getAll: jest.fn(),
    create: jest.fn(),
    edit: jest.fn(),
    delete: jest.fn(),
  } as any;
  let component: EntityComponentType;

  beforeEach(() => {
    jest.clearAllMocks();
    component = new EntityComponentClass(
      service,
      message,
      modal,
      formBuilder,
      authUserService,
    );
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('entityColumns', () => {
    it('debe indicar los campos del modelo mostrados al usuario', () => {
      const keys = component.entityColumns.map((col) => col.key);
      expect(keys).toEqual(
        expect.arrayContaining([
          'id',
          'code',
          'description',
          'orderNo',
          'isActive',
          'createdAt',
          'createdBy',
          'updatedAt',
          'updatedBy',
        ])
      );
    });

    it('debe obtener isActive si está presente', () => {
      const column = component.entityColumns.find(col => col.key === 'isActive');
      expect(column).toBeDefined();
      expect(column!.cellValue).toBeDefined();

      const itemTrue = { isActive: true } as Category;
      expect(column!.cellValue!(itemTrue)).toBe('S\u00ED');

      const itemFalse = { isActive: false } as Category;
      expect(column!.cellValue!(itemFalse)).toBe('No');

      const empty = {} as Category;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });
  });

  describe('ngOnInit', () => {
    it('debe inicializar correctamente y cargar permisos', () => {
      jest.spyOn(component, 'init').mockImplementation();
      jest.spyOn(component.authUserService.permission, 'getMap');
      component.ngOnInit();
      expect(component.init).toHaveBeenCalled();
      expect(component.authUserService.permission.getMap).toHaveBeenCalledWith(MODULE_NAME, RESOURCE_NAME);
      expect(component.permission).toEqual({ CREATE: true, READ: true, UPDATE: true, DELETE: true });
    });
  });
});