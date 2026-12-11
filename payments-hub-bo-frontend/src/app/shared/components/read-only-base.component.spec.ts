import { registerLocaleData } from '@angular/common';
import localeEsDO from '@angular/common/locales/es-DO';
import { FormBuilder, FormControl, FormControlState, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Observable, Subscriber, Subscription, of, throwError } from 'rxjs';
import { CustomValidators } from '../core/validators/custom.validators';
import { ReadOnlyBaseService } from '../service/base/read-only-base.service';
import { BaseEntity, GetPageResponse, ObservableCallbacks } from '../types';
import { EntityProperty } from '../types';
import { BaseEntityProperties } from '../constants';
import { ReadOnlyBaseComponent } from './read-only-base.component';

registerLocaleData(localeEsDO);

type EntityType = BaseEntity & { name: string; deleting?: boolean; };
class TestComponent extends ReadOnlyBaseComponent<EntityType> {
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
		service: ReadOnlyBaseService<EntityType>,
		formBuilder: FormBuilder,
		message: NzMessageService,
		modal: NzModalService,
	) {
		super(service, formBuilder, message, modal);
	}
}

describe(ReadOnlyBaseComponent.name, () => {
	let component: ReadOnlyBaseComponent<EntityType>;
	let message: jest.Mocked<NzMessageService> = { success: jest.fn(), error: jest.fn() } as any;
	let modal: jest.Mocked<NzModalService> = {
		confirm: jest.fn().mockImplementation(function (this: any, params) {
			this.params = params;
			return { triggerOk: () => params && params.nzOnOk && params.nzOnOk() };
		})
	} as any;
	let formBuilder = new FormBuilder();
	let service: jest.Mocked<ReadOnlyBaseService<EntityType>> = { getAll: jest.fn(), getPage: jest.fn(), create: jest.fn(), edit: jest.fn(), delete: jest.fn() } as any;;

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

	describe(ReadOnlyBaseComponent.prototype.constructor.name, () => {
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

	describe(ReadOnlyBaseComponent.prototype.init.name, () => {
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

	describe(ReadOnlyBaseComponent.prototype.setEntityColumns.name, () => {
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

	describe(ReadOnlyBaseComponent.prototype.getInitialPageSize.name, () => {
		it.each([
			[799, 10],
			[800, 25],
			[2000, 50],
		])('debe retornar el tamaño de página correcto para altura %d', (height, expected) => {
			Object.defineProperty(window, 'innerHeight', { value: height, configurable: true });
			expect(component.getInitialPageSize()).toBe(expected);
		});
	});

	describe(ReadOnlyBaseComponent.prototype.loadTableData.name, () => {
		it('permite completar una respuesta síncrona fuera del render inicial', () => {
			jest.useFakeTimers();
			const resp = {
				total: 1,
				result: [{ id: 1, name: 'A' }],
			} as GetPageResponse<EntityType>;
			service.getPage.mockImplementation(() => {
				expect(component.loadingTable).toBe(true);
				return of(resp);
			});

			component.init();
			expect(component.loadingTable).toBe(false);
			expect(service.getPage).not.toHaveBeenCalled();

			jest.runOnlyPendingTimers();
			expect(component.loadingTable).toBe(false);
			expect(component.tableData()).toEqual(resp.result);
			jest.useRealTimers();
		});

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

	describe(ReadOnlyBaseComponent.prototype.pageSizeChange.name, () => {
		it('debe cambiar el tamaño de página y recargar datos', () => {
			jest.spyOn(component, 'loadTableData').mockImplementation();
			component.pageSizeChange(50);
			expect(component.pageSize).toBe(50);
			expect(component.pageNo).toBe(1);
			expect(component.loadTableData).toHaveBeenCalled();
		});
	});

	describe(ReadOnlyBaseComponent.prototype.pageNoChange.name, () => {
		it('debe cambiar el número de página y recargar datos', () => {
			jest.spyOn(component, 'loadTableData').mockImplementation();
			component.pageNoChange(3);
			expect(component.pageNo).toBe(3);
			expect(component.loadTableData).toHaveBeenCalled();
		});
	});

	describe(ReadOnlyBaseComponent.prototype.getTitleModal.name, () => {
		it('debe retornar el título correcto para nuevo registro', () => {
			component.currentItem = {} as EntityType;
			expect(component.getTitleModal()).toBe('Crear nuevo registro');
		});
		it('debe retornar el título correcto para edición', () => {
			component.currentItem = { id: 5, name: 'Test' };
			expect(component.getTitleModal()).toBe('Detalles del registro #5');
		});
	});

	describe(ReadOnlyBaseComponent.prototype.getEditDetails.name, () => {
		it('debe obtener asyncronamente la info del modal', async () => {
			const params = { id: 1, name: 'A' };
			const result = await component.getEditDetails(params);
			expect(result).not.toBe(params);
			expect(result.id).toBe(params.id);
			expect(result.name).toBe(params.name);
		});
	});

	describe(ReadOnlyBaseComponent.prototype.onEditClick.name, () => {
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

	describe(ReadOnlyBaseComponent.prototype.setFormData.name, () => {
		it('debe setear los valores en el formulario', () => {
			component.setEntityColumns();
			const item = { id: 1, name: 'Test' };
			component.setFormData(item);
			expect(component.modalForm.get('id')?.value).toBe(1);
			expect(component.modalForm.get('name')?.value).toBe('Test');
		});
	});

	describe(ReadOnlyBaseComponent.prototype.getFormData.name, () => {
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

	describe(ReadOnlyBaseComponent.prototype.handleClose.name, () => {
		it('debe cerrar el modal', () => {
			component.isModalVisible = true;
			component.handleClose();
			expect(component.isModalVisible).toBe(false);
		});
	});
});