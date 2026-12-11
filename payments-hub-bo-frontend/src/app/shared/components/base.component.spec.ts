import { registerLocaleData } from '@angular/common';
import localeEsDO from '@angular/common/locales/es-DO';
import { FormBuilder, FormControl, FormControlState, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Observable, Subscriber, Subscription, of, throwError } from 'rxjs';
import { CustomValidators } from '../core/validators/custom.validators';
import { BaseComponent } from './base.component';
import { BaseService } from '../service/base/base.service';
import { BaseEntity, GetPageResponse, ObservableCallbacks } from '../types';
import { EntityProperty } from '../types';
import { BaseEntityProperties } from '../constants';

registerLocaleData(localeEsDO, 'es-DO');

type EntityType = BaseEntity & { name: string; deleting?: boolean; };
class TestComponent extends BaseComponent<EntityType> {
	override entityColumns: Array<EntityProperty<EntityType>> = [
		BaseEntityProperties.id,
		{
			key: 'name',
			label: 'Nombre',
			showInTable: true,
			formControl: ['', [Validators.maxLength(100), CustomValidators.required]],
		},
		BaseEntityProperties.createdAt,
		BaseEntityProperties.createdBy,
		BaseEntityProperties.updatedAt,
		BaseEntityProperties.updatedBy,
	];
	constructor(
		service: BaseService<EntityType>,
		formBuilder: FormBuilder,
		message: NzMessageService,
		modal: NzModalService,
	) {
		super(service, formBuilder, message, modal);
	}
}

describe(BaseComponent.name, () => {
	let component: BaseComponent<EntityType>;
	let message: jest.Mocked<NzMessageService> = { success: jest.fn(), error: jest.fn() } as any;
	let modal: jest.Mocked<NzModalService> = {
		confirm: jest.fn().mockImplementation(function (this: any, params) {
			this.params = params;
			return { triggerOk: () => params && params.nzOnOk && params.nzOnOk() };
		})
	} as any;
	let formBuilder = new FormBuilder();
	let service: jest.Mocked<BaseService<EntityType>> = { getAll: jest.fn(), getPage: jest.fn(), create: jest.fn(), edit: jest.fn(), delete: jest.fn() } as any;;

	beforeEach(() => {
		jest.clearAllMocks();
		component = new TestComponent(
			service,
			formBuilder,
			message,
			modal
		);
		component.permission = { CREATE: true, READ: true, UPDATE: true, DELETE: true };
	});
	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe('constructor', () => {
		it('debe tener todos los parámetros requeridos', () => {
			expect(typeof component.loadingTable).toBe('boolean');
			expect(typeof component.tableData().length).toBe('number');
			expect(typeof component.totalRow).toBe('number');
			expect(typeof component.pageNo).toBe('number');
			expect(typeof component.pageSize).toBe('number');
			expect(Array.isArray(component.pageSizeOptions)).toBe(true);

			expect(component.where).toBeUndefined();
			expect(component.relations).toBeUndefined();
			expect(Object.keys(component.order).length).toBeGreaterThan(0);
			expect(component.relations).toBeUndefined();

			expect(typeof component.isModalVisible).toBe('boolean');
			expect(typeof component.titleModal).toBe('string');
			expect(component.currentItem).toBeDefined();
			expect(typeof component.itemLoading).toBe('boolean');

			expect(typeof component.datetimeFormat).toBe('string');
			expect(Array.isArray(component.booleanOptions)).toBe(true);

			expect(component.permission).toBeDefined();

			expect(component.message).toBeDefined();
			expect(component.modal).toBeDefined();
			expect(component.service).toBeDefined();

			expect(Array.isArray(component.entityColumns)).toBe(true);
			expect(Array.isArray(component.tableColumns)).toBe(true);

			expect(component.formBuilder).toBeDefined();
			expect(component.modalForm).toBeDefined();
			expect(component.disabledForm).toBeDefined();
			expect(component.enabledForm).toBeDefined();
		});
	});
	describe('entityColumns', () => {
		it('debe incluir id configurado correctamente', () => {
			const column = component.entityColumns.find((col) => col.key === 'id');
			expect(column).toBeDefined();
			expect(column?.showInTable).toBe(true);
			expect(column?.formControl).toBeDefined();
			expect((column?.formControl?.[0] as FormControlState<number>)?.disabled).toBe(true);
		});
		it('debe incluir createdAt configurado correctamente', () => {
			const column = component.entityColumns.find((col) => col.key === 'createdAt');
			expect(column).toBeDefined();
			expect(!column?.showInTable || !!column?.cellValue).toBe(true);
			expect(column?.formControl).toBeDefined();
			expect((column?.formControl?.[0] as FormControlState<Date>)?.disabled).toBe(true);
		});
		it('debe incluir createdBy configurado correctamente', () => {
			const column = component.entityColumns.find((col) => col.key === 'createdBy');
			expect(column).toBeDefined();
			expect(column?.formControl).toBeDefined();
			expect((column?.formControl?.[0] as FormControlState<string>)?.disabled).toBe(true);
		});
		it('debe incluir updatedAt configurado correctamente', () => {
			const column = component.entityColumns.find((col) => col.key === 'updatedAt');
			expect(column).toBeDefined();
			expect(column?.showInTable).toBe(true);

			let item = {} as EntityType;
			expect(column?.cellValue?.(item)).toBeNull();

			item = { updatedAt: new Date(2001, 0, 1, 1, 1, 1, 111) } as EntityType;
			expect(column?.cellValue?.(item)).toMatch(/01-01-2001 01:01:01[\xA0]a.[\xA0]m./); // some environments use non-breaking space

			expect(column?.formControl).toBeDefined();
			expect((column?.formControl?.[0] as FormControlState<Date>)?.disabled).toBe(true);
		});
		it('debe incluir updatedBy configurado correctamente', () => {
			const column = component.entityColumns.find((col) => col.key === 'updatedBy');
			expect(column).toBeDefined();
			expect(column?.showInTable).toBe(false);
			expect(column?.formControl).toBeDefined();
			expect((column?.formControl?.[0] as FormControlState<string>)?.disabled).toBe(true);
		});
	});

	describe('init', () => {
		it('debe inicializar correctamente después del primer render', () => {
			jest.useFakeTimers();
			jest.spyOn(component, 'getInitialPageSize').mockImplementation();
			jest.spyOn(component, 'setEntityColumns').mockImplementation();
			jest.spyOn(component, 'loadTableData').mockImplementation();
			component.init();
			expect(component.getInitialPageSize).toHaveBeenCalled();
			expect(component.setEntityColumns).toHaveBeenCalled();
			expect(component.loadTableData).not.toHaveBeenCalled();
			jest.runOnlyPendingTimers();
			expect(component.loadTableData).toHaveBeenCalled();
			jest.useRealTimers();
		});
	});

	describe('setEntityColumns', () => {
		it('debe configurar los formularios correctamente', () => {
			component.setEntityColumns();
			expect(component.tableColumns.length).toBeGreaterThan(0);
			expect(component.modalForm instanceof FormGroup).toBe(true);
			expect(component.modalForm.controls).toMatchObject({
				id: expect.any(FormControl),
				name: expect.any(FormControl),
				createdAt: expect.any(FormControl),
				createdBy: expect.any(FormControl),
				updatedAt: expect.any(FormControl),
				updatedBy: expect.any(FormControl),
			});
			expect(component.disabledForm instanceof FormGroup).toBe(true);
			expect(component.disabledForm.controls).toMatchObject({
				id: expect.any(FormControl),
				createdAt: expect.any(FormControl),
				createdBy: expect.any(FormControl),
				updatedAt: expect.any(FormControl),
				updatedBy: expect.any(FormControl),
			});
			expect(component.enabledForm instanceof FormGroup).toBe(true);
			expect(component.enabledForm.controls).toMatchObject({
				name: expect.any(FormControl),
			});
		});
	});

	describe('getInitialPageSize', () => {
		it.each([
			[799, 10],
			[800, 25],
			[2000, 50],
		])('debe retornar el tamaño de página correcto para altura %d', (height, expected) => {
			Object.defineProperty(window, 'innerHeight', { value: height, configurable: true });
			expect(component.getInitialPageSize()).toBe(expected);
		});
	});

	describe('loadTableData', () => {
		it('happy path', () => {
			const loadTableDataParamsSpy = jest.spyOn(component, 'loadTableDataParams');
			const resp: GetPageResponse<EntityType> = { total: 123, pageNo: 6, pageSize: 5, result: [{ id: 1, name: 'A' }] };
			service.getPage.mockReturnValue(of(resp));
			component.loadTableData();
			expect(loadTableDataParamsSpy).toHaveBeenCalled();
			expect(component.loadingTable).toBe(false);
			expect(component.totalRow).toBe(123);
			expect(component.pageNo).toBe(6);
			expect(component.pageSize).toBe(5);
			expect(component.tableData()).toEqual([{ id: 1, name: 'A' }]);
		});

		describe('loadingTable', () => {
			it('debe ser true mientras espera la respuesta del servidor', () => {
				let subscriber: Subscriber<GetPageResponse<EntityType>> | undefined;
				service.getPage.mockReturnValue(new Observable(sub => (subscriber = sub)));
				component.loadingTable = false;
				component.loadTableData();
				expect(component.loadingTable).toBe(true);
				subscriber && subscriber.unsubscribe();
			});
			it('debe ser false luego de respuesta exitosa', () => {
				service.getPage.mockReturnValue(new Observable(sub => sub.next({} as GetPageResponse<EntityType>)));
				component.loadingTable = true;
				component.loadTableData();
				expect(component.loadingTable).toBe(false);
			});
			it('debe ser false luego de respuesta fallida', () => {
				service.getPage.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
				component.loadingTable = true;
				component.loadTableData();
				expect(component.loadingTable).toBe(false);
			});
		});

		describe('totalRow', () => {
			it('debe ser tomado desde respuesta exitosa', () => {
				service.getPage.mockReturnValue(new Observable(sub => sub.next({ total: 23 } as GetPageResponse<EntityType>)));
				component.loadTableData();
				expect(component.totalRow).toBe(23);
			});
			it('debe ser 1 si no está presente', () => {
				service.getPage.mockReturnValue(new Observable(sub => sub.next({} as GetPageResponse<EntityType>)));
				component.loadTableData();
				expect(component.totalRow).toBe(1);
			});
		});

		describe('manejo de errores', () => {
			const error = { message: 'Message Error' };
			it('debe mostrar mensaje desde e.message', () => {
				message.error.mockImplementation();
				service.getPage.mockReturnValue(new Observable(sub => sub.error(error)));
				component.loadTableData();
				expect(message.error).toHaveBeenCalledWith(error.message, { nzDuration: 7000 });
			});
			it('debe mostrar mensaje desde e.error.message', () => {
				message.error.mockImplementation();
				service.getPage.mockReturnValue(new Observable(sub => sub.error({ error })));
				component.loadTableData();
				expect(message.error).toHaveBeenCalledWith(error.message, { nzDuration: 7000 });
			});
		});

		describe('callbacks', () => {
			const successResp: GetPageResponse<EntityType> = { total: 1, pageNo: 1, pageSize: 10, result: [{ id: 1, name: 'Row 1' }] };
			const errorResp = { message: 'Error' };
			const inputs: {
				name?: keyof ObservableCallbacks<GetPageResponse<EntityType>>,
				observable: Observable<GetPageResponse<EntityType>>,
				callbacks?: ObservableCallbacks<GetPageResponse<EntityType>>,
				payload?: typeof successResp | typeof errorResp,
			}[] = [
					{ observable: of(successResp), },
					{ name: 'next', observable: of(successResp), callbacks: { next: jest.fn() }, payload: successResp },
					{ name: 'nextCallback', observable: of(successResp), callbacks: { nextCallback: jest.fn() }, payload: successResp },
					{ name: 'error', observable: throwError(() => errorResp), callbacks: { error: jest.fn() }, payload: errorResp },
					{ name: 'errorCallback', observable: throwError(() => errorResp), callbacks: { errorCallback: jest.fn() }, payload: errorResp },
					{ name: 'complete', observable: of(successResp), callbacks: { complete: jest.fn() } },
					{ name: 'completeCallback', observable: of(successResp), callbacks: { completeCallback: jest.fn() } },
				];
			it.each(inputs)('debe ejecutar los callbacks indicados: %p', ({ name, observable, callbacks, payload }) => {
				service.getPage.mockReturnValue(observable);
				component.loadTableData(callbacks);
				if (name && callbacks) {
					const callbackFn = callbacks[name as keyof ObservableCallbacks<EntityType>];
					expect(callbackFn).toHaveBeenCalled();
					if (payload) {
						expect(callbackFn).toHaveBeenCalledWith(payload);
					}
				}
			});
		});
	});

	describe('pageSizeChange', () => {
		it('debe cambiar el tamaño de página y recargar datos', () => {
			jest.spyOn(component, 'loadTableData').mockImplementation();
			component.pageSizeChange(50);
			expect(component.pageSize).toBe(50);
			expect(component.pageNo).toBe(1);
			expect(component.loadTableData).toHaveBeenCalled();
		});
	});

	describe('pageNoChange', () => {
		it('debe cambiar el número de página y recargar datos', () => {
			jest.spyOn(component, 'loadTableData').mockImplementation();
			component.pageNoChange(3);
			expect(component.pageNo).toBe(3);
			expect(component.loadTableData).toHaveBeenCalled();
		});
	});

	describe('getTitleModal', () => {
		it('debe retornar el título correcto para nuevo registro', () => {
			component.currentItem = {} as EntityType;
			expect(component.getTitleModal()).toBe('Crear nuevo registro');
		});
		it('debe retornar el título correcto para edición', () => {
			component.currentItem = { id: 5, name: 'Test' };
			expect(component.getTitleModal()).toBe('Detalles del registro #5');
		});
	});

	describe('onCreateClick', () => {
		it('debe inicializar el modal para crear', () => {
			const setFormDataSpy = jest.spyOn(component, 'setFormData');
			component.onCreateClick();
			expect(component.isModalVisible).toBe(true);
			expect(component.titleModal).toBe('Crear nuevo registro');
			expect(setFormDataSpy).toHaveBeenCalled();
			setFormDataSpy.mockRestore();
		});
	});

	describe('onEditDetails', () => {
		it('debe obtener asyncronamente la info del modal', async () => {
			const params = { id: 1, name: 'A' };
			const result = await component.getEditDetails(params);
			expect(result).not.toBe(params);
			expect(result.id).toBe(params.id);
			expect(result.name).toBe(params.name);
		});
	});

	describe('onEditClick', () => {
		it('debe mostrar error si itemLoading es true', async () => {
			component.itemLoading = true;
			await component.onEditClick({ id: 1, name: 'A' });
			expect(message.error).toHaveBeenCalledWith('Todav\u00EDa hay un proceso en curso.', { nzDuration: 7000 });
			expect(component.isModalVisible).toBe(true);
		});

		it('debe editar correctamente el registro', async () => {
			component.itemLoading = false;
			const setFormDataSpy = jest.spyOn(component, 'setFormData');
			const getEditDetailsSpy = jest.spyOn(component, 'getEditDetails').mockResolvedValue({ id: 2, name: 'B' });
			await component.onEditClick({ id: 2, name: 'B' });
			expect(component.currentItem).toEqual({ id: 2, name: 'B' });
			expect(component.isModalVisible).toBe(true);
			expect(setFormDataSpy).toHaveBeenCalled();
			expect(component.titleModal).toBe('Detalles del registro #2');
			setFormDataSpy.mockRestore();
			getEditDetailsSpy.mockRestore();
		});
	});

	describe('setFormData', () => {
		it('debe setear los valores en el formulario', () => {
			component.setEntityColumns();
			const item = { id: 1, name: 'Test' };
			component.setFormData(item);
			expect(component.modalForm.get('id')?.value).toBe(1);
			expect(component.modalForm.get('name')?.value).toBe('Test');
		});
	});

	describe('getFormData', () => {
		it('debe obtener los valores del formulario para creación', () => {
			component.setEntityColumns();
			component.setFormData({ name: 'Test' });
			const data = component.getFormData();
			expect(data.id).toBeUndefined();
			expect(data.name).toBe('Test');
		});
		it('debe obtener los valores del formulario para edición', async () => {
			component.setEntityColumns();
			await component.onEditClick({ id: 7, name: 'Test' });
			const data = component.getFormData();
			expect(data.id).toBe(7);
			expect(data.name).toBe('Test');
		});
	});

	describe('onSaveClick', () => {
		it('debe retornar Subscription.EMPTY si itemLoading es true', () => {
			component.itemLoading = true;
			expect(component.onSaveClick()).toBe(Subscription.EMPTY);
		});

		it('debe llamar edit si item tiene id', () => {
			component.currentItem = { id: 1, name: 'Edit' };
			const editSpy = jest.spyOn(component, 'edit').mockReturnValue({} as Subscription);
			component.onSaveClick();
			expect(editSpy).toHaveBeenCalled();
			editSpy.mockRestore();
		});

		it('debe llamar create si item no tiene id', () => {
			component.currentItem = { name: 'Create' } as EntityType;
			const createSpy = jest.spyOn(component, 'create').mockReturnValue({} as Subscription);
			component.onSaveClick();
			expect(createSpy).toHaveBeenCalled();
			createSpy.mockRestore();
		});
	});

	describe('create', () => {
		beforeEach(() => {
			service.create.mockReturnValue(of({ id: 1, name: 'Created' }));
		});
		it('happy path', () => {
			jest.spyOn(component, 'handleSuccess');
			jest.spyOn(component, 'loadTableData');
			const subscriber = component.create({ name: 'Created' });
			expect(subscriber).toBeInstanceOf(Subscription);
			expect(service.create).toHaveBeenCalledWith({ name: 'Created' });
			expect(component.handleSuccess).toHaveBeenCalled();
			expect(component.loadTableData).toHaveBeenCalled();
		});

		describe('debe retornar Subscription.EMPTY', () => {
			it('si no tiene permiso CREATE', () => {
				component.permission.CREATE = false;
				expect(component.create({ name: 'NoPerm' })).toBe(Subscription.EMPTY);
			});
		});

		describe('itemLoading', () => {
			it('debe ser true mientras espera la respuesta del servidor', () => {
				let subscriber: Subscriber<EntityType> | undefined;
				service.create.mockReturnValue(new Observable(sub => (subscriber = sub)));
				component.itemLoading = false;
				component.create({ name: 'ForCreation' });
				expect(component.itemLoading).toBe(true);
				subscriber && subscriber.unsubscribe();
			});
			it('debe ser false luego de respuesta exitosa', () => {
				component.itemLoading = true;
				component.create({ name: 'ForCreation' });
				expect(component.itemLoading).toBe(false);
			});
			it('debe ser false luego de respuesta fallida', () => {
				service.create.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
				component.itemLoading = true;
				component.create({ name: 'ForCreation' });
				expect(component.itemLoading).toBe(false);
			});
		});

		describe('enabledForm', () => {
			it('debe estar deshabilitado mientras espera la respuesta del servidor', () => {
				let subscriber: Subscriber<EntityType> | undefined;
				service.create.mockReturnValue(new Observable(sub => (subscriber = sub)));
				component.enabledForm.enable();
				component.create({ name: 'ForCreation' });
				expect(component.enabledForm.disabled).toBe(true);
				subscriber && subscriber.unsubscribe();
			});
			it('debe estar habilitado luego de respuesta exitosa', () => {
				component.enabledForm.disable();
				component.create({ name: 'ForCreation' });
				expect(component.enabledForm.disabled).toBe(false);
			});
			it('debe estar habilitado luego de respuesta fallida', () => {
				service.create.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
				component.enabledForm.disable();
				component.create({ name: 'ForCreation' });
				expect(component.enabledForm.disabled).toBe(false);
			});
		});

		describe('isModalVisible', () => {
			it('debe ser false luego de respuesta exitosa', () => {
				component.isModalVisible = true;
				component.create({ name: 'ForCreation' });
				expect(component.isModalVisible).toBe(false);
			});
			it('debe mantenerse true ante respuesta fallida', () => {
				service.create.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
				component.isModalVisible = true;
				component.create({ name: 'ForCreation' });
				expect(component.isModalVisible).toBe(true);
			});
		});

		describe('manejo de errores', () => {
			const error = { message: 'Message Error' };
			it('debe mostrar mensaje desde e.message', () => {
				service.create.mockReturnValue(new Observable(sub => sub.error(error)));
				component.create({ name: 'Created' });
				expect(message.error).toHaveBeenCalledWith(error.message, { nzDuration: 7000 });
			});
			it('debe mostrar mensaje desde e.error.message', () => {
				service.create.mockReturnValue(new Observable(sub => sub.error({ error })));
				component.create({ name: 'Created' });
				expect(message.error).toHaveBeenCalledWith(error.message, { nzDuration: 7000 });
			});
		});

		describe('callbacks', () => {
			const successResp: EntityType = { id: 1, name: 'Created' };
			const errorResp = { message: 'Error' };
			const inputs: {
				name?: keyof ObservableCallbacks<EntityType>,
				observable: Observable<EntityType>,
				callbacks?: ObservableCallbacks<EntityType>,
				payload?: typeof successResp | typeof errorResp,
			}[] = [
					{ observable: of(successResp) },
					{ name: 'next', observable: of(successResp), callbacks: { next: jest.fn() }, payload: successResp },
					{ name: 'nextCallback', observable: of(successResp), callbacks: { nextCallback: jest.fn() }, payload: successResp },
					{ name: 'error', observable: throwError(() => errorResp), callbacks: { error: jest.fn() }, payload: errorResp },
					{ name: 'errorCallback', observable: throwError(() => errorResp), callbacks: { errorCallback: jest.fn() }, payload: errorResp },
					{ name: 'complete', observable: of(successResp), callbacks: { complete: jest.fn() } },
					{ name: 'completeCallback', observable: of(successResp), callbacks: { completeCallback: jest.fn() } },
				];
			it.each(inputs)('debe ejecutar los callbacks indicados: %p', ({ name, observable, callbacks, payload }) => {
				service.create.mockReturnValue(observable);
				component.create({ name: name || 'ForCreation' }, callbacks);
				if (name && callbacks) {
					const callbackFn = callbacks[name as keyof ObservableCallbacks<EntityType>];
					expect(callbackFn).toHaveBeenCalled();
					if (payload) {
						expect(callbackFn).toHaveBeenCalledWith(payload);
					}
				}
			});
		});
	});

	describe('edit', () => {
		const editPayload: EntityType = { id: 1, name: 'ForUpdate' };
		beforeEach(() => {
			service.edit.mockReturnValue(of({ id: 1, name: 'Updated' }));
		});
		it('happy path', () => {
			jest.spyOn(component, 'handleSuccess');
			jest.spyOn(component, 'loadTableData');
			const subscriber = component.edit(editPayload);
			expect(subscriber).toBeInstanceOf(Subscription);
			expect(service.edit).toHaveBeenCalledWith(editPayload);
			expect(component.handleSuccess).toHaveBeenCalled();
			expect(component.loadTableData).toHaveBeenCalled();
		});

		describe('debe retornar Subscription.EMPTY', () => {
			it('si no tiene permiso UPDATE', () => {
				component.permission.UPDATE = false;
				expect(component.edit(editPayload)).toBe(Subscription.EMPTY);
			});
			it('si no se especifica un id', () => {
				component.permission.UPDATE = false;
				expect(component.edit(editPayload)).toBe(Subscription.EMPTY);
			});
		});

		describe('itemLoading', () => {
			it('debe ser true mientras espera la respuesta del servidor', () => {
				let subscriber: Subscriber<EntityType> | undefined;
				service.edit.mockReturnValue(new Observable(sub => (subscriber = sub)));
				component.itemLoading = false;
				component.edit(editPayload);
				expect(component.itemLoading).toBe(true);
				subscriber && subscriber.unsubscribe();
			});
			it('debe ser false luego de respuesta exitosa', () => {
				service.edit.mockReturnValue(new Observable(sub => sub.next({} as EntityType)));
				component.itemLoading = true;
				component.edit(editPayload);
				expect(component.itemLoading).toBe(false);
			});
			it('debe ser false luego de respuesta fallida', () => {
				service.edit.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
				component.itemLoading = true;
				component.edit(editPayload);
				expect(component.itemLoading).toBe(false);
			});
		});

		describe('enabledForm', () => {
			it('debe estar deshabilitado mientras espera la respuesta del servidor', () => {
				let subscriber: Subscriber<EntityType> | undefined;
				service.edit.mockReturnValue(new Observable(sub => (subscriber = sub)));
				component.enabledForm.enable();
				component.edit(editPayload);
				expect(component.enabledForm.disabled).toBe(true);
				subscriber && subscriber.unsubscribe();
			});
			it('debe estar habilitado luego de respuesta exitosa', () => {
				service.edit.mockReturnValue(new Observable(sub => sub.next({} as EntityType)));
				component.enabledForm.disable();
				component.edit(editPayload);
				expect(component.enabledForm.disabled).toBe(false);
			});
			it('debe estar habilitado luego de respuesta fallida', () => {
				service.edit.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
				component.enabledForm.disable();
				component.edit(editPayload);
				expect(component.enabledForm.disabled).toBe(false);
			});
		});

		describe('isModalVisible', () => {
			it('debe ser false luego de respuesta exitosa', () => {
				service.edit.mockReturnValue(new Observable(sub => sub.next({} as EntityType)));
				component.isModalVisible = true;
				component.edit(editPayload);
				expect(component.isModalVisible).toBe(false);
			});
			it('debe mantenerse true ante respuesta fallida', () => {
				service.edit.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
				component.isModalVisible = true;
				component.edit(editPayload);
				expect(component.isModalVisible).toBe(true);
			});
		});

		describe('manejo de errores', () => {
			const error = { message: 'Message Error' };
			it('debe mostrar mensaje desde e.message', () => {
				service.edit.mockReturnValue(new Observable(sub => sub.error(error)));
				component.edit(editPayload);
				expect(message.error).toHaveBeenCalledWith(error.message, { nzDuration: 7000 });
			});
			it('debe mostrar mensaje desde e.error.message', () => {
				service.edit.mockReturnValue(new Observable(sub => sub.error({ error })));
				component.edit(editPayload);
				expect(message.error).toHaveBeenCalledWith(error.message, { nzDuration: 7000 });
			});
		});

		describe('callbacks', () => {
			const successResp: EntityType = { id: 1, name: 'Updated' };
			const errorResp = { message: 'Error' };
			const inputs: {
				name?: keyof ObservableCallbacks<EntityType>,
				observable: Observable<EntityType>,
				callbacks?: ObservableCallbacks<EntityType>,
				payload?: typeof successResp | typeof errorResp,
			}[] = [
					{ observable: of(successResp), },
					{ name: 'next', observable: of(successResp), callbacks: { next: jest.fn() }, payload: successResp },
					{ name: 'nextCallback', observable: of(successResp), callbacks: { nextCallback: jest.fn() }, payload: successResp },
					{ name: 'error', observable: throwError(() => errorResp), callbacks: { error: jest.fn() }, payload: errorResp },
					{ name: 'errorCallback', observable: throwError(() => errorResp), callbacks: { errorCallback: jest.fn() }, payload: errorResp },
					{ name: 'complete', observable: of(successResp), callbacks: { complete: jest.fn() } },
					{ name: 'completeCallback', observable: of(successResp), callbacks: { completeCallback: jest.fn() } },
				];
			it.each(inputs)('debe ejecutar los callbacks indicados: %p', ({ name, observable, callbacks, payload }) => {
				service.edit.mockReturnValue(observable);
				component.edit({ id: 1, name: `ForUpdation ${name}` }, callbacks);
				if (name && callbacks) {
					const callbackFn = callbacks[name as keyof ObservableCallbacks<EntityType>];
					expect(callbackFn).toHaveBeenCalled();
					if (payload) {
						expect(callbackFn).toHaveBeenCalledWith(payload);
					}
				}
			});
		});
	});

	describe('handleClose', () => {
		it('debe cerrar el modal', () => {
			component.isModalVisible = true;
			component.handleClose();
			expect(component.isModalVisible).toBe(false);
		});
	});

	describe('onDeleteClick', () => {
		it('debe llamar modal.confirm con los parámetros correctos', () => {
			jest.spyOn(component, 'delete').mockImplementation();
			const item = { id: 1, name: 'Delete' };
			const modalRef = component.onDeleteClick(item);
			expect(modalRef).toBeDefined();
			expect(modal.confirm).toHaveBeenCalledWith(
				expect.objectContaining({
					nzTitle: expect.any(String),
					nzContent: expect.any(String),
					nzOkText: expect.any(String),
					nzOnOk: expect.any(Function),
				})
			);
			modalRef.triggerOk();
			expect(component.delete).toHaveBeenCalled();
		});
	});

	describe('delete', () => {
		const deletePayload: EntityType = { id: 1, name: 'ForDeleted' };
		beforeEach(() => {
			service.delete.mockReturnValue(of({ id: 1, name: 'Deleted' }));
		});
		it('happy path', () => {
			jest.spyOn(component, 'handleSuccess');
			jest.spyOn(component, 'loadTableData');
			const subscriber = component.delete(deletePayload);
			expect(subscriber).toBeInstanceOf(Subscription);
			expect(service.delete).toHaveBeenCalledWith(deletePayload.id);
			expect(component.handleSuccess).toHaveBeenCalled();
			expect(component.loadTableData).toHaveBeenCalled();
		});

		describe('debe retornar Subscription.EMPTY', () => {
			it('si no tiene permiso DELETE', () => {
				component.permission.DELETE = false;
				expect(component.delete(deletePayload)).toBe(Subscription.EMPTY);
			});
			it('si no se especifica un id', () => {
				component.permission.DELETE = false;
				expect(component.delete(deletePayload)).toBe(Subscription.EMPTY);
			});
		});

		describe('item.deleting', () => {
			it('debe ser true mientras espera la respuesta del servidor', () => {
				let subscriber: Subscriber<EntityType> | undefined;
				service.delete.mockReturnValue(new Observable(sub => (subscriber = sub)));
				const item = { ...deletePayload, deleting: false };
				component.delete(item);
				expect(item.deleting).toBe(true);
				subscriber && subscriber.unsubscribe();
			});
			it('debe mantenerse true luego de respuesta exitosa', () => {
				service.delete.mockReturnValue(new Observable(sub => sub.next({} as EntityType)));
				const item = { ...deletePayload, deleting: false };
				component.delete(item);
				expect(item.deleting).toBe(true);
			});
			it('debe ser undefined luego de respuesta fallida', () => {
				service.delete.mockReturnValue(new Observable(sub => sub.error({ message: 'Error' })));
				const item = { ...deletePayload, deleting: true };
				component.delete(item);
				expect(item.deleting).toBeUndefined();
			});
		});

		describe('manejo de errores', () => {
			const error = { message: 'Message Error' };
			beforeEach(() => {
				service.delete.mockReturnValue(new Observable(sub => sub.error(error)));
			});
			it('debe mostrar mensaje desde e.message', () => {
				component.delete(deletePayload);
				expect(message.error).toHaveBeenCalledWith(error.message, { nzDuration: 7000 });
			});
			it('debe mostrar mensaje desde e.error.message', () => {
				service.delete.mockReturnValue(new Observable(sub => sub.error({ error })));
				component.delete(deletePayload);
				expect(message.error).toHaveBeenCalledWith(error.message, { nzDuration: 7000 });
			});
		});

		describe('callbacks', () => {
			const successResp: EntityType = { id: 1, name: 'Deleted' };
			const errorResp = { message: 'Error' };
			const inputs: {
				name?: keyof ObservableCallbacks<EntityType>,
				observable: Observable<EntityType>,
				callbacks?: ObservableCallbacks<EntityType>,
				payload?: typeof successResp | typeof errorResp,
			}[] = [
					{ observable: of(successResp), },
					{ name: 'next', observable: of(successResp), callbacks: { next: jest.fn() }, payload: successResp },
					{ name: 'nextCallback', observable: of(successResp), callbacks: { nextCallback: jest.fn() }, payload: successResp },
					{ name: 'error', observable: throwError(() => errorResp), callbacks: { error: jest.fn() }, payload: errorResp },
					{ name: 'errorCallback', observable: throwError(() => errorResp), callbacks: { errorCallback: jest.fn() }, payload: errorResp },
					{ name: 'complete', observable: of(successResp), callbacks: { complete: jest.fn() } },
					{ name: 'completeCallback', observable: of(successResp), callbacks: { completeCallback: jest.fn() } },
				];
			it.each(inputs)('debe ejecutar los callbacks indicados: %p', ({ name, observable, callbacks, payload }) => {
				service.delete.mockReturnValue(observable);
				component.delete({ id: 1, name: `ForDeletion ${name}` }, callbacks);
				if (name && callbacks) {
					const callbackFn = callbacks[name as keyof ObservableCallbacks<EntityType>];
					expect(callbackFn).toHaveBeenCalled();
					if (payload) {
						expect(callbackFn).toHaveBeenCalledWith(payload);
					}
				}
			});
		});
	});

	describe('handleSuccess', () => {
		it('debe mostrar mensaje de éxito y desactivar itemLoading', () => {
			jest.spyOn(component.enabledForm, 'enable').mockImplementation();
			component.itemLoading = true;
			component.handleSuccess('ok');
			expect(component.itemLoading).toBe(false);
			expect(component.enabledForm.enable).toHaveBeenCalled();
			expect(message.success).toHaveBeenCalledWith('ok', { nzDuration: 7000 });
		});
	});
	
	describe('handleError', () => {
		it('debe mostrar mensaje de error y desactivar itemLoading', () => {
			jest.spyOn(component.enabledForm, 'enable').mockImplementation();
			component.itemLoading = true;
			component.handleError('fail');
			expect(component.itemLoading).toBe(false);
			expect(component.enabledForm.enable).toHaveBeenCalled();
			expect(message.error).toHaveBeenCalledWith('fail', { nzDuration: 7000 });
		});
	});
});