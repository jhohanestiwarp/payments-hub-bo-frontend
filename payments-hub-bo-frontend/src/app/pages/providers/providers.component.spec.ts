import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Observable, of, throwError } from 'rxjs';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { AuthPermissionService } from '../../shared/auth/services/auth-permission.service';
import { MODULE_NAME } from '../../shared/constants';
import { ResourceNames } from '../../shared/enums';
import { BaseComponent } from '../../shared/components/base.component';
import { ObservableCallbacks } from '../../shared/types';
import { ProvidersComponent } from './providers.component';
import { Provider, ProvidersService } from '../../shared/service/providers.service';
import { EventEmitter } from '@angular/core';

type EntityType = Provider;
type EntityService = ProvidersService;
type EntityComponentType = ProvidersComponent;
const EntityComponentClass = ProvidersComponent;
const RESOURCE_NAME = ResourceNames.PROVIDERS;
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
    component.permission = authUserService.permission.getMap(MODULE_NAME, RESOURCE_NAME);
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  describe('constructor', () => {
    it('debe crear el componente correctamente', () => {
      expect(component).toBeDefined();
      expect(component).toHaveProperty('entityColumns');
      expect(component).toHaveProperty('isActiveSubscriber');
    });
  });

  describe('entityColumns', () => {
    it('debe indicar los campos del modelo mostrados al usuario', () => {
      const keys = component.entityColumns.map((col) => col.key);
      expect(keys).toEqual(
        expect.arrayContaining([
          'id',
          'code',
          'name',
          'transactionalAccount',
          'isActive',
          'adapterEndpointUrl',
          'meta',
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

      const itemTrue = { isActive: true } as Provider;
      expect(column!.cellValue!(itemTrue)).toBe('S\u00ED');

      const itemFalse = { isActive: false } as Provider;
      expect(column!.cellValue!(itemFalse)).toBe('No');

      const empty = {} as Provider;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });
  });

  describe('ngOnInit', () => {
    it('debe inicializar correctamente', () => {
      jest.spyOn(component, 'init').mockImplementation();
      jest.spyOn(component.authUserService.permission, 'getMap');

      component.ngOnInit();

      expect(component.init).toHaveBeenCalled();
      expect(component.authUserService.permission.getMap).toHaveBeenCalledWith(MODULE_NAME, RESOURCE_NAME);
      expect(component.permission).toEqual({ CREATE: true, READ: true, UPDATE: true, DELETE: true });
    });
  });

  describe('setEntityColumns', () => {
    it('debe invocar al m\u00E9todo padre', () => {
      jest.spyOn(BaseComponent.prototype, 'setEntityColumns').mockImplementation();
      component.setEntityColumns();
      expect(BaseComponent.prototype.setEntityColumns).toHaveBeenCalled();
    });

    it('debe subscribirse a cambios en isActive', () => {
      let subscriber: NonNullable<((newValue: EntityType['isActive']) => void)> = undefined as any;
      const subscribeSpy = jest.spyOn(EventEmitter.prototype, 'subscribe').mockImplementation(((subscriberFn: any) => {
        subscriber = subscriberFn;
      }) as any);
      component.setEntityColumns();
      expect(subscribeSpy).toHaveBeenCalled();
      expect(subscriber).toBeDefined();
    });
  });

  describe('isActiveSubscriber', () => {
    let subscribeSpy: jest.MockInstance<any, any>;
    let subscriber: NonNullable<((newValue: EntityType['isActive'] | null) => void)> = undefined as any;
    let adapterEndpointUrlControl: NonNullable<FormGroup['controls'][0]>;

    beforeEach(() => {
      subscribeSpy = jest.spyOn(EventEmitter.prototype, 'subscribe').mockImplementation(((subscriberFn: any) => {
        subscriber = subscriberFn;
      }) as any);
      component.setEntityColumns();
      adapterEndpointUrlControl = component.enabledForm.controls['adapterEndpointUrl']!;
      jest.spyOn(adapterEndpointUrlControl, 'addValidators');
      jest.spyOn(adapterEndpointUrlControl, 'removeValidators');
      jest.spyOn(adapterEndpointUrlControl, 'updateValueAndValidity');
    });
    afterEach(() => {
      jest.restoreAllMocks();
      subscriber = undefined as any;
      adapterEndpointUrlControl = undefined as any;
    });

    it.each([
      { isActive: true, method: 'addValidators' },
      { isActive: false, method: 'removeValidators' },
      { isActive: null, method: 'removeValidators' },
    ] as {
      isActive: EntityType['isActive'] | null;
      method: 'addValidators' | 'removeValidators';
    }[])('debe cambiar requerido de adapterEndpointUrl según isActive: %p', (input) => {
      subscriber(input.isActive);
      expect(adapterEndpointUrlControl[input.method]).toHaveBeenCalled();
      expect(adapterEndpointUrlControl.updateValueAndValidity).toHaveBeenCalled();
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
      const getFormDataSpy = jest.spyOn(component, 'getFormData').mockReturnValue(reqData);
      const onEditClickSpy = jest.spyOn(component, 'onEditClick').mockImplementation();
      const loadTableDataSpy = jest.spyOn(component, 'loadTableData').mockImplementation();
      const respData = { id: 1, ...reqData } as EntityType;
      service.create.mockReturnValue(new Observable((subscriber) => subscriber.next(respData)));
      component.isModalVisible = true;

      await new Promise(resolve => {
        component.onSaveClick();
        setTimeout(resolve, 1);
      });

      expect(onEditClickSpy).toHaveBeenCalledWith(respData);
      expect(component.isModalVisible).toBe(true);
      getFormDataSpy.mockRestore();
      onEditClickSpy.mockRestore();
      loadTableDataSpy.mockRestore();
    });

    it.each([
      [{ id: 0, code: 'create', name: 'next            ' } as EntityType, { next: jest.fn() }, of({} as EntityType)],
      [{ id: 0, code: 'create', name: 'error           ' } as EntityType, { error: jest.fn() }, throwError(() => 'Error Message')],
      [{ id: 0, code: 'create', name: 'complete        ' } as EntityType, { complete: jest.fn() }, of({} as EntityType)],
      [{ id: 0, code: 'create', name: 'nextCallback    ' } as EntityType, { nextCallback: jest.fn() }, of({} as EntityType)],
      [{ id: 0, code: 'create', name: 'errorCallback   ' } as EntityType, { errorCallback: jest.fn() }, throwError(() => ({ detail: 'Error Message' }))],
      [{ id: 0, code: 'create', name: 'completeCallback' } as EntityType, { completeCallback: jest.fn() }, of({} as EntityType)],
      [{ id: 1, code: 'update', name: 'next            ' } as EntityType, { next: jest.fn() }, of({} as EntityType)],
      [{ id: 1, code: 'update', name: 'error           ' } as EntityType, { error: jest.fn() }, throwError(() => ({ detail: 'Error Message' }))],
      [{ id: 1, code: 'update', name: 'complete        ' } as EntityType, { complete: jest.fn() }, of({} as EntityType)],
      [{ id: 1, code: 'update', name: 'nextCallback    ' } as EntityType, { nextCallback: jest.fn() }, of({} as EntityType)],
      [{ id: 1, code: 'update', name: 'errorCallback   ' } as EntityType, { errorCallback: jest.fn() }, throwError(() => ({ detail: 'Error Message' }))],
      [{ id: 1, code: 'update', name: 'completeCallback' } as EntityType, { completeCallback: jest.fn() }, of({} as EntityType)],
    ] as [
      EntityType,
      ObservableCallbacks<EntityType>,
      Observable<EntityType>,
    ][])('debe ejecutar callback de la creación/edición si se especifican: %p', async (itemPayload, callbacks, observable) => {
      const getFormDataSpy = jest.spyOn(component, 'getFormData').mockReturnValue(itemPayload);
      const onEditClickSpy = jest.spyOn(component, 'onEditClick').mockImplementation();
      const loadTableDataSpy = jest.spyOn(component, 'loadTableData').mockImplementation();
      if (!itemPayload.id) service.create.mockReturnValue(observable);
      if (itemPayload.id) service.edit.mockReturnValue(observable);
      const callbackKey = itemPayload.name.trim() as keyof ObservableCallbacks<EntityType>;
      const callback = callbacks[callbackKey];
      component.isModalVisible = true;

      await new Promise(resolve => {
        component.onSaveClick(callbacks);
        setTimeout(resolve, 0);
      });
      expect(callback).toHaveBeenCalled();
      if (callbackKey != 'next') {
        expect(component.isModalVisible).toBe(true);
      }
      getFormDataSpy.mockRestore();
      onEditClickSpy.mockRestore();
      loadTableDataSpy.mockRestore();
    });
  });
});