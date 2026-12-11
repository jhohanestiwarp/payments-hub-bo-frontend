import { FormBuilder } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Observable, of, throwError } from 'rxjs';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { AuthPermissionService } from '../../shared/auth/services/auth-permission.service';
import { MODULE_NAME } from '../../shared/constants';
import { ResourceNames } from '../../shared/enums';
import { BaseComponent } from '../../shared/components/base.component';
import { ObservableCallbacks } from '../../shared/types';
import { BillersComponent } from './billers.component';
import { Biller, BillersService } from '../../shared/service/billers.service';
import { Category, CategoriesService } from '../../shared/service/categories.service';

type EntityType = Biller;
type EntityService = BillersService;
type EntityComponentType = BillersComponent;
const EntityComponentClass = BillersComponent;
const RESOURCE_NAME = ResourceNames.BILLERS;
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

  const categoriesService: jest.Mocked<CategoriesService> = {
    getAll: jest.fn(),
  } as any;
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
      categoriesService
    );
    component.permission = authUserService.permission.getMap(MODULE_NAME, RESOURCE_NAME);
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('relations', () => {
    it('debe indicar relaciones necesarias para cargar sus datos', () => {
      expect(component.relations).toEqual({ category: true });
    });
  });

  describe('entityColumns', () => {
    it('debe indicar los campos del modelo mostrados al usuario', () => {
      const keys = component.entityColumns.map((col) => col.key);
      expect(keys).toEqual(
        expect.arrayContaining([
          'id',
          'code',
          'description',
          'categoryId',
          'orderNo',
          'isActive',
          'forIndividuals',
          'forBusinesses',
          'contractLabel',
          'contractValidator',
          'refillOnly',
          'meta',
          'createdAt',
          'createdBy',
          'updatedAt',
          'updatedBy',
        ])
      );
    });

    it('debe obtener descripción de Categoría si está presente', () => {
      const column = component.entityColumns.find(col => col.key === 'categoryId');
      expect(column).toBeDefined();
      expect(column!.cellValue).toBeDefined();

      const item = { category: { id: 1, code: 'C001', description: 'Category 001' } } as Biller;
      expect(column!.cellValue!(item)).toBe('Category 001');

      const empty = {} as Biller;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });

    it('debe obtener isActive si está presente', () => {
      const column = component.entityColumns.find(col => col.key === 'isActive');
      expect(column).toBeDefined();
      expect(column!.cellValue).toBeDefined();

      const itemTrue = { isActive: true } as Biller;
      expect(column!.cellValue!(itemTrue)).toBe('S\u00ED');

      const itemFalse = { isActive: false } as Biller;
      expect(column!.cellValue!(itemFalse)).toBe('No');

      const empty = {} as Biller;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });

    it('debe obtener forIndividuals si está presente', () => {
      const column = component.entityColumns.find(col => col.key === 'forIndividuals');
      expect(column).toBeDefined();
      expect(column!.cellValue).toBeDefined();

      const itemTrue = { forIndividuals: true } as Biller;
      expect(column!.cellValue!(itemTrue)).toBe('S\u00ED');

      const itemFalse = { forIndividuals: false } as Biller;
      expect(column!.cellValue!(itemFalse)).toBe('No');

      const empty = {} as Biller;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });

    it('debe obtener forBusinesses si está presente', () => {
      const column = component.entityColumns.find(col => col.key === 'forBusinesses');
      expect(column).toBeDefined();
      expect(column!.cellValue).toBeDefined();

      const itemTrue = { forBusinesses: true } as Biller;
      expect(column!.cellValue!(itemTrue)).toBe('S\u00ED');

      const itemFalse = { forBusinesses: false } as Biller;
      expect(column!.cellValue!(itemFalse)).toBe('No');

      const empty = {} as Biller;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });

    it('debe obtener refillOnly si está presente', () => {
      const column = component.entityColumns.find(col => col.key === 'refillOnly');
      expect(column).toBeDefined();
      expect(column!.cellValue).toBeDefined();

      const itemTrue = { refillOnly: true } as Biller;
      expect(column!.cellValue!(itemTrue)).toBe('S\u00ED');

      const itemFalse = { refillOnly: false } as Biller;
      expect(column!.cellValue!(itemFalse)).toBe('No');

      const empty = {} as Biller;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });
  });

  describe('ngOnInit', () => {
    it('debe inicializar correctamente y cargar categorías', () => {
      jest.spyOn(component, 'init').mockImplementation();
      jest.spyOn(component.authUserService.permission, 'getMap');
      jest.spyOn(component, 'loadCategories').mockImplementation();
      component.ngOnInit();
      expect(component.init).toHaveBeenCalled();
      expect(component.authUserService.permission.getMap).toHaveBeenCalledWith(MODULE_NAME, RESOURCE_NAME);
      expect(component.permission).toEqual({ CREATE: true, READ: true, UPDATE: true, DELETE: true });
      expect(component.loadCategories).toHaveBeenCalled();
    });
  });

  describe('loadCategories', () => {
    it('debe establecer loadingCategories en true mientras espera la respuesta del servidor', () => {
      // Simula un Observable que no llama inmediatamente a next/error
      let subscriberNextFn: Function | undefined;
      categoriesService.getAll.mockReturnValue(
        new Observable((sub) => {
          subscriberNextFn = sub.next.bind(sub);
        }),
      );

      component.loadingCategories = false;
      component.loadCategories();

      expect(component.loadingCategories).toBe(true);

      // Simula llegada de respuesta
      subscriberNextFn && subscriberNextFn({ result: [] });
      expect(component.loadingCategories).toBe(false);
    });

    describe('lista de categorías', () => {
      it('debe asignar valor a la lista de categorías', () => {
        const total = 1;
        const result: Category[] = [{ id: 1, code: 'cat1', description: 'Cat 1' } as Category];
        categoriesService.getAll.mockReturnValue(new Observable(sub => sub.next({ total, result })));
        component.loadCategories();
        expect(component.loadingCategories).toBe(false);
        expect(component.categories()).toEqual(result);
      });

      it('debe mantener la lista como arreglo aunque no llegue en la respuesta', () => {
        categoriesService.getAll.mockReturnValue(new Observable(sub => sub.next({ total: 0, result: undefined as any })));
        component.loadCategories();
        expect(Array.isArray(component.categories())).toBe(true);
      });

      it('debe manejar error y mostrar mensaje', () => {
        const errorMessage = 'Message Error';
        message.error.mockImplementation();
        categoriesService.getAll.mockReturnValue(new Observable(sub => sub.error({ message: errorMessage })));
        component.loadCategories();
        expect(component.loadingCategories).toBe(false);
        expect(message.error.mock.lastCall?.[0]).toEqual(errorMessage);
      });
    });
  });

  describe('setFormData', () => {
    it.each([
      [{ meta: { foo: 'bar' } }, '{\n  "foo": "bar"\n}'],
      [{ meta: undefined }, '{}'],
      [{ meta: null }, '{}'],
    ] as [EntityType, string][])('debe serializar meta correctamente: %p', (input, expected) => {
      const superSetFormData = jest.spyOn(BaseComponent.prototype, 'setFormData').mockImplementation();
      component.setFormData(input);
      expect(input.meta).toBe(expected);
      expect(superSetFormData).toHaveBeenCalledWith(input);
      superSetFormData.mockRestore();
    });
  });

  describe('getFormData', () => {
    it('debe deserializar meta si es string', () => {
      const superGetFormData = jest.spyOn(BaseComponent.prototype, 'getFormData').mockReturnValue({
        meta: '{"foo":"bar"}',
      } as EntityType);
      const result = component.getFormData();
      expect(result.meta).toEqual({ foo: 'bar' });
      superGetFormData.mockRestore();
    });

    it('debe asignar objeto vacío si meta no es string', () => {
      const superGetFormData = jest.spyOn(BaseComponent.prototype, 'getFormData').mockReturnValue({
        meta: undefined,
      } as EntityType);

      const result = component.getFormData();
      expect(result.meta).toEqual({});
      superGetFormData.mockRestore();
    });

    it('debe lanzar error si meta es string inválido', () => {
      const superGetFormData = jest.spyOn(BaseComponent.prototype, 'getFormData').mockReturnValue({
        meta: '{invalid}',
      } as EntityType);

      expect(() => component.getFormData()).toThrow();
      superGetFormData.mockRestore();
    });
  });

  describe('onSaveClick', () => {
    it('debe actualizar el modal con los nuevos datos y dejarlo abierto', async () => {
      const reqData = { code: 'biller1' } as EntityType;
      jest.spyOn(component, 'getFormData').mockReturnValue(reqData);
      jest.spyOn(component, 'onEditClick').mockImplementation();
      jest.spyOn(component, 'loadTableData').mockImplementation();
      const respData = { id: 1, ...reqData } as EntityType;
      service.create.mockReturnValue(new Observable(sub => sub.next(respData)));
      component.isModalVisible = true;

      component.onSaveClick();

      await new Promise(resolve => setTimeout(resolve, 1));
      expect(component.isModalVisible).toBe(true);
      expect(component.onEditClick).toHaveBeenCalledWith(respData);
    });
    
    it.each([
      [{ id: 0, code: 'create', description: 'next            ' } as EntityType, { next: jest.fn() }, of({} as EntityType)],
      [{ id: 0, code: 'create', description: 'error           ' } as EntityType, { error: jest.fn() }, throwError(() => ({ detail: 'Error Message' }))],
      [{ id: 0, code: 'create', description: 'complete        ' } as EntityType, { complete: jest.fn() }, of({} as EntityType)],
      [{ id: 0, code: 'create', description: 'nextCallback    ' } as EntityType, { nextCallback: jest.fn() }, of({} as EntityType)],
      [{ id: 0, code: 'create', description: 'errorCallback   ' } as EntityType, { errorCallback: jest.fn() }, throwError(() => ({ detail: 'Error Message' }))],
      [{ id: 0, code: 'create', description: 'completeCallback' } as EntityType, { completeCallback: jest.fn() }, of({} as EntityType)],
      [{ id: 1, code: 'update', description: 'next            ' } as EntityType, { next: jest.fn() }, of({} as EntityType)],
      [{ id: 1, code: 'update', description: 'error           ' } as EntityType, { error: jest.fn() }, throwError(() => ({ detail: 'Error Message' }))],
      [{ id: 1, code: 'update', description: 'complete        ' } as EntityType, { complete: jest.fn() }, of({} as EntityType)],
      [{ id: 1, code: 'update', description: 'nextCallback    ' } as EntityType, { nextCallback: jest.fn() }, of({} as EntityType)],
      [{ id: 1, code: 'update', description: 'errorCallback   ' } as EntityType, { errorCallback: jest.fn() }, throwError(() => ({ detail: 'Error Message' }))],
      [{ id: 1, code: 'update', description: 'completeCallback' } as EntityType, { completeCallback: jest.fn() }, of({} as EntityType)],
    ] as [
      EntityType,
      ObservableCallbacks<EntityType>,
      Observable<EntityType>,
    ][])('debe ejecutar callback de la creación/edición si se especifican: %p', async (itemPayload, callbacks, observable) => {
      jest.spyOn(component, 'getFormData').mockReturnValue(itemPayload);
      jest.spyOn(component, 'onEditClick').mockImplementation();
      jest.spyOn(component, 'loadTableData').mockImplementation();
      if (!itemPayload.id) service.create.mockReturnValue(observable);
      if (itemPayload.id) service.edit.mockReturnValue(observable);
      const callbackKey = itemPayload.description.trim() as keyof ObservableCallbacks<EntityType>;
      const callback = callbacks[callbackKey];
      component.isModalVisible = true;

      component.onSaveClick(callbacks);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(callback).toHaveBeenCalled();
      if (callbackKey != 'next') {
        expect(component.isModalVisible).toBe(true);
      }
    });
  });
});