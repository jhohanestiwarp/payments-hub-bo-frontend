import { FormBuilder, FormGroup } from '@angular/forms';
import { EventEmitter } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Observable, Subscriber } from 'rxjs';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { AuthPermissionService } from '../../shared/auth/services/auth-permission.service';
import { MODULE_NAME } from '../../shared/constants';
import { ResourceNames } from '../../shared/enums';
import { BaseComponent } from '../../shared/components/base.component';
import { BillerToProvidersComponent } from './biller-to-providers.component';
import { BillerToProvider, BillerToProvidersService } from '../../shared/service/biller-to-providers.service';
import { Biller, BillersService } from '../../shared/service/billers.service';
import { Provider, ProvidersService } from '../../shared/service/providers.service';
import { GetAllResponse, GetPageParams } from '../../shared/types';
import { AppConfigService } from '../../shared/auth/services/config/config.service';
import { IEnvironment } from '../../shared/core/interfaces';

type Entity = BillerToProvider;
type EntityService = BillerToProvidersService;
type EntityComponentType = BillerToProvidersComponent;
const EntityComponentClass = BillerToProvidersComponent;
const BILLERS_RESOURCE = ResourceNames.BILLERS;
const PROVIDERS_RESOURCE = ResourceNames.PROVIDERS;
describe(EntityComponentClass.name, () => {
  const message: jest.Mocked<NzMessageService> = {
    success: jest.fn(),
    error: jest.fn(),
  } as any;
  const modal: jest.Mocked<NzModalService> = {
    confirm: jest.fn(),
  } as any;
  const formBuilder = new FormBuilder();

  const userPermissions = [{
    moduleName: MODULE_NAME,
    permissions: [
      { rsid: BILLERS_RESOURCE, rsname: BILLERS_RESOURCE, scopes: ['leer', 'eliminar', 'modificar', 'crear'], },
      { rsid: PROVIDERS_RESOURCE, rsname: PROVIDERS_RESOURCE, scopes: ['leer', 'eliminar', 'modificar', 'crear'], },
    ],
  }];
  const authUserService: jest.Mocked<AuthUserService> = {
    permission: new AuthPermissionService(),
  } as jest.Mocked<AuthUserService>;
  authUserService.permission.setInitialState(userPermissions);

  const billersService: jest.Mocked<BillersService> = {
    getAll: jest.fn(),
  } as any;
  const providersService: jest.Mocked<ProvidersService> = {
    getAll: jest.fn(),
  } as any;
  const configService: jest.Mocked<AppConfigService<IEnvironment>> = {
    getConfigValue: jest.fn().mockImplementation((key: keyof IEnvironment) => {
      const config: IEnvironment = {
        // refillMaxAmount: 10000,
      } as IEnvironment;
      return config[key];
    }),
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
      billersService,
      providersService,
      configService,
    );
  });
  afterEach(() => jest.restoreAllMocks());

  describe(EntityComponentClass.prototype.constructor.name, () => {
    it('debe crear el componente correctamente', () => {
      expect(component).toBeDefined();
      expect(component).toHaveProperty('from');
      expect(component).toHaveProperty('screenComponent');
      expect(component).toHaveProperty('parentItem');
      expect(component).toHaveProperty('commissionValueIcon');
      expect(component).toHaveProperty('commissionTypeOptions');
      expect(component).toHaveProperty('entityColumns');
      expect(component).toHaveProperty('billers');
      expect(component).toHaveProperty('loadingBillers');
      expect(component).toHaveProperty('providers');
      expect(component).toHaveProperty('loadingProviders');
    });
  });

  describe('entityColumns', () => {
    it('debe indicar los campos del modelo mostrados al usuario', () => {
      const keys = component.entityColumns.map((col) => col.key);
      expect(keys).toEqual(
        expect.arrayContaining([
          'id',
          'billerId',
          'providerId',
          'providerBillerCode',
          'orderNo',
          'isActive',
          'commissionType',
          'commissionValue',
          'allowPartialPayment',
          'allowOverpayment',
          'refillMinValue',
          'refillMaxValue',
          'meta',
          'createdAt',
          'createdBy',
          'updatedAt',
          'updatedBy',
        ])
      );
    });

    it('debe obtener label de billerId si está presente', () => {
      const column = component.entityColumns.find(col => col.key === 'billerId');
      expect(column).toBeDefined();
      expect(column!.cellValue).toBeDefined();

      const item = { biller: { id: 1, code: 'B001', description: 'Biller 001' } } as BillerToProvider;
      expect(column!.cellValue!(item)).toBe('Biller 001');

      const empty = {} as BillerToProvider;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });

    it('debe obtener label de providerId si está presente', () => {
      const column = component.entityColumns.find(col => col.key === 'providerId');
      expect(column).toBeDefined();
      expect(column!.cellValue).toBeDefined();

      const item = { provider: { id: 1, code: 'P001', name: 'Provider 001' } } as BillerToProvider;
      expect(column!.cellValue!(item)).toBe('Provider 001');

      const empty = {} as BillerToProvider;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });

    it('debe obtener label de isActive si está presente', () => {
      const column = component.entityColumns.find(col => col.key === 'isActive');
      expect(column).toBeDefined();
      expect(column!.cellValue).toBeDefined();

      const itemTrue = { isActive: true } as BillerToProvider;
      expect(column!.cellValue!(itemTrue)).toBe('S\u00ED');

      const itemFalse = { isActive: false } as BillerToProvider;
      expect(column!.cellValue!(itemFalse)).toBe('No');

      const empty = {} as BillerToProvider;
      expect(() => column!.cellValue!(empty)).not.toThrow();
    });
  });

  describe(EntityComponentClass.prototype.ngOnInit.name, () => {
    it('debe inicializar correctamente y cargar billers y providers', () => {
      jest.spyOn(component, 'init').mockImplementation();
      jest.spyOn(component, 'loadBillers').mockImplementation();
      jest.spyOn(component, 'loadProviders').mockImplementation();
      jest.spyOn(component.authUserService.permission, 'getMap');

      component.ngOnInit();

      expect(component.init).toHaveBeenCalled();
      expect(component.authUserService.permission.getMap).toHaveBeenCalledWith(MODULE_NAME, BILLERS_RESOURCE);
      expect(component.authUserService.permission.getMap).toHaveBeenCalledWith(MODULE_NAME, PROVIDERS_RESOURCE);
      expect(component.permission).toEqual({ CREATE: true, READ: true, UPDATE: true, DELETE: true });
      expect(component.loadBillers).toHaveBeenCalled();
      expect(component.loadProviders).toHaveBeenCalled();
    });
  });

  describe(EntityComponentClass.prototype.setEntityColumns.name, () => {
    it('debe excluir la columna billerId desde BillersComponent', () => {
      component.from = 'billers';
      component.setEntityColumns();
      expect(component.entityColumns.some(col => col.key === 'billerId')).toBe(false);
      expect(component.entityColumns.some(col => col.key === 'providerId')).toBe(true);
    });

    it('debe excluir la columna providerId desde ProvidersComponent', () => {
      component.from = 'providers';
      component.setEntityColumns();
      expect(component.entityColumns.some(col => col.key === 'providerId')).toBe(false);
      expect(component.entityColumns.some(col => col.key === 'billerId')).toBe(true);
    });

    it('debe ocultar columnas de auditoría de actualización', () => {
      component.setEntityColumns();
      expect(component.entityColumns.find(col => col.key === 'id')?.showInTable).toBe(true);
      expect(component.entityColumns.find(col => col.key === 'updatedAt')?.showInTable).toBe(false);
      expect(component.entityColumns.find(col => col.key === 'updatedBy')?.showInTable).toBe(false);
    });

    it('debe subscribirse a cambios en commissionType', () => {
      let subscriber: NonNullable<((newValue: Entity['commissionType']) => void)> = undefined as any;
      const subscribeSpy = jest.spyOn(EventEmitter.prototype, 'subscribe').mockImplementation(((subscriberFn: any) => {
        subscriber = subscriberFn;
      }) as any);
      component.setEntityColumns();
      expect(subscribeSpy).toHaveBeenCalled();
      expect(subscriber).toBeDefined();
    });
  });

  describe(EntityComponentClass.prototype.commissionTypeSubscriber.name, () => {
    let subscribeSpy: jest.MockInstance<any, any>;
    let subscriber: NonNullable<((newValue: Entity['commissionType']) => void)> = undefined as any;
    let commissionValueControl: NonNullable<FormGroup['controls'][0]>;

    beforeEach(() => {
      subscribeSpy = jest.spyOn(EventEmitter.prototype, 'subscribe').mockImplementation(((subscriberFn: any) => {
        subscriber = subscriberFn;
      }) as any);
      component.setEntityColumns();
      commissionValueControl = component.enabledForm.controls['commissionValue']!;
      jest.spyOn(commissionValueControl, 'disable');
      jest.spyOn(commissionValueControl, 'enable');
      jest.spyOn(commissionValueControl, 'setValue');
      jest.spyOn(commissionValueControl, 'updateValueAndValidity');
    });
    afterEach(() => {
      jest.restoreAllMocks();
      subscriber = undefined as any;
    });

    it.each([
      { commissionType: 'none', icon: 'stop', enabled: false, value: 0 },
      { commissionType: '%', icon: 'percentage', enabled: true, value: undefined },
      { commissionType: 'DOP', icon: 'dollar', enabled: true, value: undefined },
      { commissionType: 'USD', icon: 'dollar', enabled: true, value: undefined },
      { commissionType: 'NOT_IMPLEMENTED', icon: 'stop', enabled: true, value: undefined },
    ])('debe cambiar commissionValue y commissionIcon según commissionType: %p', (input) => {
      subscriber(input.commissionType);
      expect(component.commissionValueIcon).toBe(input.icon);
      expect(commissionValueControl.enabled).toBe(input.enabled);
      expect(commissionValueControl.updateValueAndValidity).toHaveBeenCalled();
      if (input.value !== undefined) {
        expect(commissionValueControl.value).toBe(input.value);
      }
    });
  });

  describe(EntityComponentClass.prototype.loadTableDataRelations.name, () => {
    it('debe apagar la relación biller desde Billers', () => {
      component.from = 'billers';
      let params = {} as GetPageParams<Entity>;
      component.loadTableDataRelations(params);
      expect(params.relations).toMatchObject({ provider: true });

      params = { relations: {} };
      component.loadTableDataRelations(params);
      expect(params.relations).toMatchObject({ provider: true });

      params = { relations: { biller: true, provider: false } };
      component.loadTableDataRelations(params);
      expect(params.relations).toMatchObject({ biller: false, provider: true });
    });

    it('debe apagar la relación provider desde Providers', () => {
      component.from = 'providers';
      let params = {} as GetPageParams<Entity>;
      component.loadTableDataRelations(params);
      expect(params.relations).toMatchObject({ biller: true });

      params = { relations: {} };
      component.loadTableDataRelations(params);
      expect(params.relations).toMatchObject({ biller: true });

      params = { relations: { biller: true, provider: true } };
      component.loadTableDataRelations(params);
      expect(params.relations).toMatchObject({ biller: true, provider: false });
    });

    it('debe encender ambas relaciones desde otro lugar', () => {
      component.from = 'other';
      const params: any = { relations: {} };
      component.loadTableDataRelations(params);
      expect(params.relations).toEqual({ biller: true, provider: true });
    });
  });

  describe(EntityComponentClass.prototype.loadTableDataWhere.name, () => {
    it('debe agregar filtro billerId desde Billers', () => {
      component.from = 'billers';
      let params = {} as GetPageParams<Entity>;
      component.loadTableDataWhere(params);
      expect(params.where).toMatchObject({ billerId: undefined });

      component.parentItem = { id: 5 } as Biller;
      params = { where: { id: 1 } };
      component.loadTableDataWhere(params);
      expect(params.where).toMatchObject({ billerId: 5, id: 1 });

      params = { where: [{ id: 1 }, { id: 2 }] as any };
      component.loadTableDataWhere(params);
      expect(params.where).toMatchObject([{ id: 1, billerId: 5 }, { id: 2, billerId: 5 }]);
    });

    it('debe agregar filtro providerId desde Providers', () => {
      component.from = 'providers';
      let params = {} as GetPageParams<Entity>;
      component.loadTableDataWhere(params);
      expect(params.where).toMatchObject({ providerId: undefined });

      component.parentItem = { id: 5 } as Provider;
      params = { where: { id: 1 } };
      component.loadTableDataWhere(params);
      expect(params.where).toMatchObject({ providerId: 5, id: 1 });

      params = { where: [{ id: 1 }, { id: 2 }] as any };
      component.loadTableDataWhere(params);
      expect(params.where).toMatchObject([{ id: 1, providerId: 5 }, { id: 2, providerId: 5 }]);
    });

    it('debe mantener los filtros desde otro lugar', () => {
      component.from = 'other';
      let params = {} as GetPageParams<Entity>;
      component.loadTableDataWhere(params);
      expect(params.where).toMatchObject({});

      component.parentItem = { id: 5 } as Provider;
      params = { where: { id: 1 } };
      component.loadTableDataWhere(params);
      expect(params.where).toMatchObject({ id: 1 });

      params = { where: [{ id: 1 }, { id: 2 }] as any };
      component.loadTableDataWhere(params);
      expect(params.where).toMatchObject([{ id: 1 }, { id: 2 }]);
    });
  });

  describe(EntityComponentClass.prototype.loadTableDataParams.name, () => {
    it('debe ordenar por id desde otra pantalla', () => {
      jest.spyOn(BaseComponent.prototype, 'loadTableDataParams');
      jest.spyOn(component, 'loadTableDataRelations').mockImplementation();
      jest.spyOn(component, 'loadTableDataWhere').mockImplementation();
      component.from = 'other';
      const params = component.loadTableDataParams();
      expect(component.loadTableDataRelations).toHaveBeenCalled();
      expect(component.loadTableDataWhere).toHaveBeenCalled();
      expect(params).toHaveProperty('relations');
      expect(params).toHaveProperty('where');
      expect(params.order).toMatchObject({ id: 'ASC' });
      expect(params).toHaveProperty('pageNo');
      expect(params).toHaveProperty('pageSize');
      expect(params).toHaveProperty('select');
    });
    it('debe ordenar por orderNo-id desde Billers', () => {
      component.from = 'billers';
      const params = component.loadTableDataParams();
      expect(params.order).toMatchObject({ orderNo: 'ASC', id: 'ASC' });
    });
    it('debe ordenar por orderNo-biller desde Providers', () => {
      component.from = 'providers';
      const params = component.loadTableDataParams();
      expect(params.order).toMatchObject({ biller: { description: 'ASC' }, id: 'ASC' });
    });
  });

  describe(EntityComponentClass.prototype.loadBillers.name, () => {
    describe('loadingBillers', () => {
      it('debe ser true mientras espera la respuesta del servidor', () => {
        let subscriber: Subscriber<GetAllResponse<Biller>> | undefined;
        billersService.getAll.mockReturnValue(new Observable(sub => (subscriber = sub)));
        component.loadingBillers = false;
        component.loadBillers();
        expect(component.loadingBillers).toBe(true);
        subscriber && subscriber.unsubscribe();
      });
      it('debe ser false luego de respuesta exitosa', () => {
        billersService.getAll.mockReturnValue(new Observable(sub => sub.next({ total: 0, result: [] })));
        component.loadingBillers = true;
        component.loadBillers();
        expect(component.loadingBillers).toBe(false);
      });
      it('debe ser false luego de respuesta fallida', () => {
        billersService.getAll.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
        component.loadingBillers = true;
        component.loadBillers();
        expect(component.loadingBillers).toBe(false);
      });
    });
    describe('billers', () => {
      it('debe asignar valor a la lista de facturadores', () => {
        const total = 1;
        const result: Biller[] = [{ id: 1, code: 'biller1', description: 'Biller 1' } as Biller];
        billersService.getAll.mockReturnValue(new Observable(sub => sub.next({ total, result })));
        component.loadBillers();
        expect(component.loadingBillers).toBe(false);
        expect(component.billers).toEqual(result);
      });
      it('debe mantener la lista como arreglo aunque no llegue en la respuesta', () => {
        billersService.getAll.mockReturnValue(new Observable(sub => sub.next({ total: 0, result: undefined as any })));
        component.loadBillers();
        expect(Array.isArray(component.billers)).toBe(true);
      });
    });
    describe('manejo de errores', () => {
      const error = { message: 'Message Error' };
      beforeEach(() => {
        message.error.mockImplementation();
      });
      it('debe mostrar mensaje desde e.message', () => {
        billersService.getAll.mockReturnValue(new Observable(sub => sub.error(error)));
        component.loadBillers();
        expect(message.error.mock.lastCall?.[0]).toEqual(error.message);
      });
      it('debe mostrar mensaje desde e.error.message', () => {
        billersService.getAll.mockReturnValue(new Observable(sub => sub.error({ error })));
        component.loadBillers();
        expect(message.error.mock.lastCall?.[0]).toEqual(error.message);
      });
    });
  });

  describe(EntityComponentClass.prototype.loadProviders.name, () => {
    describe('loadingProviders', () => {
      it('debe ser true mientras espera la respuesta del servidor', () => {
        let subscriber: Subscriber<GetAllResponse<Provider>> | undefined;
        providersService.getAll.mockReturnValue(new Observable(sub => (subscriber = sub)));
        component.loadingProviders = false;
        component.loadProviders();
        expect(component.loadingProviders).toBe(true);
        subscriber && subscriber.unsubscribe();
      });
      it('debe ser false luego de respuesta exitosa', () => {
        providersService.getAll.mockReturnValue(new Observable(sub => sub.next({ total: 0, result: [] })));
        component.loadingProviders = true;
        component.loadProviders();
        expect(component.loadingProviders).toBe(false);
      });
      it('debe ser false luego de respuesta fallida', () => {
        providersService.getAll.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
        component.loadingProviders = true;
        component.loadProviders();
        expect(component.loadingProviders).toBe(false);
      });
    });
    describe('providers', () => {
      it('debe asignar valor a la lista de proveedores', () => {
        const total = 1;
        const result: Provider[] = [{ id: 1, code: 'provider1', name: 'Provider 1' } as Provider];
        providersService.getAll.mockReturnValue(new Observable(sub => sub.next({ total, result })));
        component.loadProviders();
        expect(component.loadingProviders).toBe(false);
        expect(component.providers).toEqual(result);
      });
      it('debe mantener la lista como arreglo aunque no llegue en la respuesta', () => {
        providersService.getAll.mockReturnValue(new Observable(sub => sub.next({ total: 0, result: undefined as any })));
        component.loadProviders();
        expect(Array.isArray(component.providers)).toBe(true);
      });
    });
    describe('manejo de errores', () => {
      const error = { message: 'Message Error' };
      beforeEach(() => {
        message.error.mockImplementation();
      });
      it('debe mostrar mensaje desde e.message', () => {
        providersService.getAll.mockReturnValue(new Observable(sub => sub.error(error)));
        component.loadProviders();
        expect(message.error.mock.lastCall?.[0]).toEqual(error.message);
      });
      it('debe mostrar mensaje desde e.error.message', () => {
        providersService.getAll.mockReturnValue(new Observable(sub => sub.error({ error })));
        component.loadProviders();
        expect(message.error.mock.lastCall?.[0]).toEqual(error.message);
      });
    });
  });

  describe(EntityComponentClass.prototype.setFormData.name, () => {
    it('debe invocar el método padre', () => {
      const superSetFormData = jest.spyOn(BaseComponent.prototype, 'setFormData');
      component.setFormData({} as Entity);
      expect(superSetFormData).toHaveBeenCalled();
    });
    describe('commission', () => {
      it.each([
        [{ commissionType: null, commissionValue: 0 }, { commissionType: 'none', commissionValue: 0 }],
        [{ commissionType: '%', commissionValue: undefined }, { commissionType: '%', commissionValue: 0 }],
        [{ commissionType: '%', commissionValue: 0 }, { commissionType: '%', commissionValue: 0 }],
        [{ commissionType: 'DOP', commissionValue: 1 }, { commissionType: 'DOP', commissionValue: 1 }],
        [{ commissionType: 'USD', commissionValue: 5.02 }, { commissionType: 'USD', commissionValue: 5.02 }],
      ] as [Entity, Entity][])('debe inicializar commissionType y commissionValue correctamente: %p', (input, expected) => {
        const superSetFormData = jest.spyOn(BaseComponent.prototype, 'setFormData').mockImplementation();
        component.setFormData(input);
        expect(input.commissionType).toBe(expected.commissionType);
        expect(input.commissionValue).toBe(expected.commissionValue);
        expect(superSetFormData).toHaveBeenCalledWith(input);
        superSetFormData.mockRestore();
      });
    });
    describe('meta', () => {
      it.each([
        [{ meta: { foo: 'bar' } }, '{\n  "foo": "bar"\n}'],
        [{ meta: undefined }, '{}'],
        [{ meta: null }, '{}'],
      ] as [Entity, string][])('debe inicializar meta correctamente: %p', (input, expected) => {
        const superSetFormData = jest.spyOn(BaseComponent.prototype, 'setFormData').mockImplementation();
        component.setFormData(input);
        expect(input.meta).toBe(expected);
        expect(superSetFormData).toHaveBeenCalledWith(input);
        superSetFormData.mockRestore();
      });
    });
  });

  describe(EntityComponentClass.prototype.getFormData.name, () => {
    it('debe invocar el método padre', () => {
      const superGetFormData = jest.spyOn(BaseComponent.prototype, 'getFormData');
      component.getFormData();
      expect(superGetFormData).toHaveBeenCalled();
    });
    describe('commission', () => {
      it.each([
        [{ commissionType: 'none', commissionValue: undefined }, { commissionType: null, commissionValue: 0 }],
        [{ commissionType: '%', commissionValue: 0 }, { commissionType: '%', commissionValue: 0 }],
        [{ commissionType: 'DOP', commissionValue: 1.5 }, { commissionType: 'DOP', commissionValue: 1.5 }],
        [{ commissionType: 'USD', commissionValue: 250 }, { commissionType: 'USD', commissionValue: 250 }],
      ] as [Entity, Entity][])('debe convertir el tipo vacío a null y dejar igual los demás: %p', (input, expected) => {
        component.setEntityColumns();
        component.setFormData(input);
        const result = component.getFormData();
        expect(result.commissionType).toEqual(expected.commissionType);
        expect(result.commissionValue).toEqual(expected.commissionValue);
      });
    });
    describe('meta', () => {
      it.each([
        [{}, { meta: {} }],
        [{ meta: null }, { meta: {} }],
        [{ meta: '{}' }, { meta: {} }],
        [{ meta: '{\n  "foo": "bar"\n}' }, { meta: { foo: 'bar' } }],
        [{ meta: { id: 1 } }, { meta: { id: 1 } }],
      ])('debe obtener meta siempre como un objeto: %p', (input, expected) => {
        component.setEntityColumns();
        component.setFormData(input as Entity);
        const result = component.getFormData();
        expect(result.meta).toEqual(expected.meta);
      });
      it('debe lanzar error si meta es string inválido', () => {
        component.setEntityColumns();
        component.setFormData({ meta: '{ invalidJson: }' } as Entity);
        expect(() => component.getFormData()).toThrow();
      });
    });
    describe('parentId', () => {
      it.each([
        { from: 'billers', parentItem: {}, expectedProp: 'billerId', expectedValue: 0 },
        { from: 'billers', parentItem: { id: 5 }, expectedProp: 'billerId', expectedValue: 5 },
        { from: 'providers', parentItem: {}, expectedProp: 'providerId', expectedValue: 0 },
        { from: 'providers', parentItem: { id: 5 }, expectedProp: 'providerId', expectedValue: 5 },
      ])('debe asignar el parentId dependiendo de la pantalla: %p', ({ from, parentItem, expectedProp, expectedValue }) => {
        component.from = from;
        component.parentItem = parentItem as any;
        const formData = component.getFormData();
        expect((formData as any)[expectedProp]).toEqual(expectedValue);
      });
    });
  });
});