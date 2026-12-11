import { FormBuilder } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { of, throwError } from 'rxjs';
import { AuthPermissionService } from '../../../../shared/auth/services/auth-permission.service';
import { AuthUserService } from '../../../../shared/auth/services/auth-user.service';
import { MODULE_NAME } from '../../../../shared/constants';
import { ResourceNames } from '../../../../shared/enums';
import { ConciliationService } from '../../services/conciliation.service';
import { ConciliationComponent } from '../conciliation.component';
import '../../../../../../tests/jest-global-mocks';

const RESOURCE_NAME = ResourceNames.REPORT_CONCILIATIONS;

describe('ConciliationComponent', () => {
  const formBuilder: jest.Mocked<FormBuilder> = {
    group: jest.fn(),
  } as any;

  let mockMessage: jest.Mocked<NzMessageService>;
  mockMessage = {
    error: jest.fn(),
    success: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
    loading: jest.fn(),
    create: jest.fn(),
    remove: jest.fn(),
  } as any;

  const userPermissions = [
    {
      moduleName: MODULE_NAME,
      permissions: [{ rsid: RESOURCE_NAME, rsname: RESOURCE_NAME, scopes: ['leer'] }],
    },
  ];

  const authUserService: jest.Mocked<AuthUserService> = {
    permission: new AuthPermissionService(),
  } as jest.Mocked<AuthUserService>;
  authUserService.permission.setInitialState(userPermissions);

  let mockConciliationService: jest.Mocked<ConciliationService>;
  mockConciliationService = {
    getPaginated: jest.fn(),
    exportReport: jest.fn(),
  } as any;

  const mockBillersService = {
    getAll: jest.fn(),
  } as any;

  const mockCategoriesService = {
    getAll: jest.fn(),
  } as any;

  let component: ConciliationComponent;

  beforeEach(async () => {
    jest.clearAllMocks();

    component = new ConciliationComponent(
      formBuilder,
      mockMessage,
      authUserService,
      mockConciliationService,
      mockBillersService,
      mockCategoriesService
    );

    component.filterForm = {
      setValue: jest.fn(function (val) {
        this.value = val;
      }),
      value: {},
      getRawValue: jest.fn(function () {
        return this.value;
      }),
      get: jest.fn(),
      invalid: false,
    } as any;

    component.handleError = jest.fn();
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('rangeDateValidator', () => {
    it('debe retornar null si el rango es válido (menos de 3 meses)', () => {
      const start = new Date('2023-01-01');
      const end = new Date('2023-03-01');
      const control = { value: [start, end] } as any;
      expect(component.rangeDateValidator(control)).toBeNull();
    });

    it('debe retornar error si el rango es mayor a 3 meses', () => {
      const start = new Date('2023-01-01');
      const end = new Date('2023-05-01');
      const control = { value: [start, end] } as any;
      const result = component.rangeDateValidator(control);
      expect(result).toHaveProperty('rangeDate');
      expect(result!['rangeDate']).toHaveProperty('es');
      expect(result!['rangeDate']).toHaveProperty('en');
    });

    it('debe retornar null si el valor es nulo o incompleto', () => {
      expect(component.rangeDateValidator({ value: null } as any)).toBeNull();
      expect(component.rangeDateValidator({ value: [null, null] } as any)).toBeNull();
      expect(component.rangeDateValidator({ value: [new Date(), null] } as any)).toBeNull();
      expect(component.rangeDateValidator({ value: [null, new Date()] } as any)).toBeNull();
    });
  });

  describe('ngOnInit', () => {
    it('debe inicializar permisos, pageSize, billers y cargar datos de la tabla', () => {
      jest.spyOn(component, 'getInitialPageSize').mockReturnValue(25);
      jest.spyOn(component, 'getListBillers').mockImplementation();
      jest.spyOn(component, 'getListCategories').mockImplementation();
      jest.spyOn(component, 'getFilter').mockImplementation();
      jest.spyOn(component, 'loadTableData').mockImplementation();

      component.ngOnInit();

      expect(component.permission).toEqual({ READ: true });
      expect(component.getInitialPageSize).toHaveBeenCalled();
      expect(component.pageSize).toBe(25);
      expect(component.getListBillers).toHaveBeenCalled();
      expect(component.getListCategories).toHaveBeenCalled();
      expect(component.getFilter).toHaveBeenCalled();
      expect(component.loadTableData).toHaveBeenCalled();
    });
  });

  describe('getListBillers', () => {
    it('debe setear facturadores de forma correcta', () => {
      const billersMock = [{ id: 1, name: 'Biller1' }];
      mockBillersService.getAll.mockReturnValue(of({ result: billersMock }));

      component.getListBillers();

      expect(mockBillersService.getAll).toHaveBeenCalled();
      expect(component.billers).toEqual(billersMock);
    });

    it('debe mostrar mensaje de error en caso de fallo', () => {
      mockBillersService.getAll.mockReturnValue(throwError(() => ({ error: { message: 'fail' } })));

      component.getListBillers();

      expect(mockMessage.error).toHaveBeenCalledWith('fail', { nzDuration: 7000 });
    });
  });

  describe('getInitialPageSize', () => {
    it.each([
      [700, 10],
      [1000, 25],
      [2500, 50],
    ])('debe retornar el tamaño de página correcto para la altura %i', (height, expected) => {
      Object.defineProperty(globalThis, 'innerHeight', { value: height, configurable: true });
      expect(component.getInitialPageSize()).toBe(expected);
    });
  });

  describe('getListCategories', () => {
    it('debe setear categorias y marcar todas por defecto', () => {
      const categoriesMock = [
        { id: 1, description: 'Cat1' },
        { id: 2, description: 'Cat2' },
      ];
      const onAllCategoriesCheckedChangeSpy = jest
        .spyOn(component, 'onAllCategoriesCheckedChange')
        .mockImplementation();
      mockCategoriesService.getAll.mockReturnValue(of({ result: categoriesMock }));

      component.getListCategories();

      expect(mockCategoriesService.getAll).toHaveBeenCalled();
      expect(component.categories).toEqual(categoriesMock as any);
      expect(onAllCategoriesCheckedChangeSpy).toHaveBeenCalledWith(true);
    });

    it('debe mostrar mensaje de error en caso de fallo', () => {
      mockCategoriesService.getAll.mockReturnValue(throwError(() => ({ error: { message: 'fail' } })));

      component.getListCategories();

      expect(mockMessage.error).toHaveBeenCalledWith('fail', { nzDuration: 7000 });
    });
  });

  describe('getFilter', () => {
    it('debe retornar el payload correcto con todos los campos', () => {
      const start = new Date('2023-01-01');
      const end = new Date('2023-01-02');
      jest.spyOn(component, 'areAllCategoriesSelected').mockReturnValue(false);
      component.filterForm?.setValue({ rangeDate: [start, end], billerId: 5, categoryId: ['2', '4'] });

      const result = component.getFilter();

      expect(result).toEqual({
        startDate: start.toISOString().split('T')[0],
        endDate: end.toISOString().split('T')[0],
        billerId: 5,
        categoryId: [2, 4],
      });
    });

    it('debe retornar nulls para rangeDate faltante', () => {
      component.filterForm?.setValue({ rangeDate: null, billerId: 'all', categoryId: [] });

      const result = component.getFilter();

      expect(result).toEqual({
        startDate: null,
        endDate: null,
        billerId: null,
        categoryId: null,
      });
    });

    it('debe setear billerId a null si es "all"', () => {
      const start = new Date('2023-01-01');
      const end = new Date('2023-01-02');
      component.filterForm?.setValue({ rangeDate: [start, end], billerId: 'all' });

      const result = component.getFilter();

      expect(result.billerId).toBeNull();
    });

    it('debe retornar categoryId null cuando estan todas seleccionadas', () => {
      const start = new Date('2023-01-01');
      const end = new Date('2023-01-02');
      jest.spyOn(component, 'areAllCategoriesSelected').mockReturnValue(true);
      component.filterForm?.setValue({ rangeDate: [start, end], billerId: 5, categoryId: [2, 4] });

      const result = component.getFilter();

      expect(result.categoryId).toBeNull();
    });
  });

  describe('submitFilterForm', () => {
    it('debe llamar a loadTableData con el payload del filtro', () => {
      const payload = { startDate: '2023-01-01', endDate: '2023-01-02', billerId: 1, categoryId: [6,9] };
      jest.spyOn(component, 'getFilter').mockReturnValue(payload);
      const loadTableDataSpy = jest.spyOn(component, 'loadTableData').mockImplementation();

      component.submitFilterForm();

      expect(loadTableDataSpy).toHaveBeenCalledWith(payload);
    });
  });

  describe('clearFilterForm', () => {
    it('debe resetear filterForm y tableData', () => {
      // Mock explícito para filterForm
      component.filterForm = {
        reset: jest.fn(),
        value: { rangeDate: null, billerId: 'all' },
      } as any;
      const onAllCategoriesCheckedChangeSpy = jest
        .spyOn(component, 'onAllCategoriesCheckedChange')
        .mockImplementation();

      component.tableData = [{ id: 1 } as any];
      component.totalRow = 10;
      component.pageNo = 2;

      component.clearFilterForm();

      expect(component.filterForm?.reset).toHaveBeenCalled();
      expect(component.tableData).toEqual([]);
      expect(component.totalRow).toBe(1);
      expect(component.pageNo).toBe(1);
      expect(onAllCategoriesCheckedChangeSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('category filters', () => {
    beforeEach(() => {
      component.categories = [
        { id: 1, description: 'Cat1' } as any,
        { id: 2, description: 'Cat2' } as any,
        { id: 3, description: 'Cat3' } as any,
      ];
      component.filterForm = {
        get: jest.fn((key: string) => {
          if (key === 'categoryId') {
            return {
              value: [1, 2, 3],
              setValue: jest.fn(),
              markAsDirty: jest.fn(),
            };
          }
          return null;
        }),
      } as any;
    });

    it('areAllCategoriesSelected debe retornar true cuando todas estan seleccionadas', () => {
      expect(component.areAllCategoriesSelected()).toBe(true);
    });

    it('isCategorySelected debe retornar true para categorias seleccionadas', () => {
      expect(component.isCategorySelected(2)).toBe(true);
      expect(component.isCategorySelected(99)).toBe(false);
    });

    it('getCategoryFilterLabel debe retornar Ninguna si no hay seleccion', () => {
      component.filterForm = {
        get: jest.fn((key: string) => {
          if (key === 'categoryId') {
            return { value: [] };
          }
          return null;
        }),
      } as any;

      expect(component.getCategoryFilterLabel()).toBe('Ninguna');
    });
  });

  describe('loadTableData', () => {
    it('debe no llamar al servicio si el formulario es inválido', () => {
      // Mock filterForm con getter invalid
      Object.defineProperty(component, 'filterForm', {
        value: {},
        writable: true,
      });
      Object.defineProperty(component.filterForm, 'invalid', {
        get: () => true,
      });

      component.loadTableData({});

      expect(mockConciliationService.getPaginated).not.toHaveBeenCalled();
    });

    it('debe setear tableData y loadingData en \u00E9xito', () => {
      Object.defineProperty(component, 'filterForm', {
        value: {},
        writable: true,
      });
      Object.defineProperty(component.filterForm, 'invalid', {
        get: () => false,
      });

      const result = { total: 5, pageNo: 2, pageSize: 10, result: [{ id: 1 }] };
      mockConciliationService.getPaginated.mockReturnValue(of(result));

      component.loadTableData({ billerId: 1, startDate: '2023-01-01', endDate: '2023-01-02' });

      expect(component.loadingData).toBe(false);
      expect(component.totalRow).toBe(5);
      expect(component.pageNo).toBe(2);
      expect(component.pageSize).toBe(10);
      expect(component.tableData).toEqual(result.result);
    });

    it('debe mostrar mensaje de errores de falla', () => {
      Object.defineProperty(component, 'filterForm', {
        value: {},
        writable: true,
      });
      Object.defineProperty(component.filterForm, 'invalid', {
        get: () => false,
      });

      mockConciliationService.getPaginated.mockReturnValue(throwError(() => ({ error: { message: 'fail' } })));

      component.loadTableData({});

      expect(component.loadingData).toBe(false);
      expect(mockMessage.error).toHaveBeenCalledWith('fail', { nzDuration: 7000 });
    });
  });

  describe('pageSizeChange', () => {
    it('debe actualizar pageSize y recargar datos', () => {
      const payload = { startDate: '2023-01-01', endDate: '2023-01-02', billerId: 1, categoryId: [3] };
      jest.spyOn(component, 'getFilter').mockReturnValue(payload);
      const loadTableDataSpy = jest.spyOn(component, 'loadTableData').mockImplementation();

      component.pageSizeChange(100);

      expect(component.pageSize).toBe(100);
      expect(component.pageNo).toBe(1);
      expect(loadTableDataSpy).toHaveBeenCalledWith(payload);
    });

    it('no debe llamar a loadTableData si el payload es falso', () => {
      jest.spyOn(component, 'getFilter').mockReturnValue(undefined as any);
      const loadTableDataSpy = jest.spyOn(component, 'loadTableData').mockImplementation();

      component.pageSizeChange(50);

      expect(loadTableDataSpy).not.toHaveBeenCalled();
    });
  });

  describe('pageNoChange', () => {
    it('debe actualizar pageNo y recargar datos', () => {
      const payload = { startDate: '2023-01-01', endDate: '2023-01-02', billerId: 1, categoryId: [3,5] };
      jest.spyOn(component, 'getFilter').mockReturnValue(payload);
      const loadTableDataSpy = jest.spyOn(component, 'loadTableData').mockImplementation();

      component.pageNoChange(3);

      expect(component.pageNo).toBe(3);
      expect(loadTableDataSpy).toHaveBeenCalledWith(payload);
    });
  });

  describe('toggleFilter', () => {
    it('debe alternar isCollapse', () => {
      component.isCollapse = true;
      component.toggleFilter();
      expect(component.isCollapse).toBe(false);
      component.toggleFilter();
      expect(component.isCollapse).toBe(true);
    });
  });

  describe('exportReport', () => {
    beforeEach(() => {
      if (!component.filterForm) {
        component.filterForm = {
          get: jest.fn(),
        } as any;
      } else if (!component.filterForm?.get) {
        component.filterForm.get = jest.fn();
      }
      jest.spyOn(component, 'getFilter');
    });

    it('debe mostrar error si falta startDate o endDate', () => {
      component.getFilter = jest.fn().mockReturnValue({ startDate: null, endDate: null });
      const markAsDirty = jest.fn();
      const setErrors = jest.fn();
      (component.filterForm?.get as jest.Mock).mockReturnValue({ markAsDirty, setErrors });

      component.exportReport('csv');

      expect(markAsDirty).toHaveBeenCalled();
      expect(setErrors).toHaveBeenCalled();
      expect(component.loadingData).toBe(false);
    });

    it('debe mostrar error si falta el control rangeDate', () => {
      component.getFilter = jest.fn().mockReturnValue({ startDate: null, endDate: null });
      (component.filterForm?.get as jest.Mock).mockReturnValue(null);

      component.exportReport('csv');

      expect(mockMessage.error).toHaveBeenCalled();
      expect(component.loadingData).toBe(false);
    });

    it('debe llamar a exportReport y descargar el archivo en caso de éxito', () => {
      const payload = { startDate: '2023-01-01', endDate: '2023-01-02', billerId: 1 };
      component.getFilter = jest.fn().mockReturnValue(payload);
      const blobData = new Blob(['test'], { type: 'application/octet-stream' });
      mockConciliationService.exportReport.mockReturnValue(of(blobData));

      // Mock window.URL.createObjectURL and revokeObjectURL
      (globalThis as any).URL = {
        createObjectURL: jest.fn().mockReturnValue('blob:url'),
        revokeObjectURL: jest.fn(),
      };
      // Mock document.createElement and body.appendChild/removeChild
      const clickMock = jest.fn();
      jest.spyOn(document, 'createElement').mockReturnValue({
        set href(val: string) {},
        set download(val: string) {},
        click: clickMock,
        style: {},
      } as any);
      const appendChildSpy = jest.spyOn(document.body, 'appendChild').mockImplementation();
      const removeChildSpy = jest.spyOn(document.body, 'removeChild').mockImplementation();

      component.exportReport('csv');

      expect(mockConciliationService.exportReport).toHaveBeenCalledWith({ ...payload, format: 'csv' });
      expect(globalThis.URL.createObjectURL as jest.Mock).toHaveBeenCalled();
      expect(clickMock).toHaveBeenCalled();
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
      expect(globalThis.URL.revokeObjectURL as jest.Mock).toHaveBeenCalled();
      expect(component.loadingData).toBe(false);
    });

    it('debe mostrar un mensaje de error en caso de fallo en exportReport', () => {
      const payload = { startDate: '2023-01-01', endDate: '2023-01-02', billerId: 1 };
      component.getFilter = jest.fn().mockReturnValue(payload);
      // Simula el error con la estructura esperada por el componente
      mockConciliationService.exportReport.mockReturnValue(
        throwError(() => ({ error: { detaill: 'fail' } }))
      );

      component.exportReport('csv');

      expect(component.handleError).toHaveBeenCalledWith( { detaill: 'fail'  });
    });

    it('debe usar el nombre de archivo correcto para xlsx', () => {
      const payload = { startDate: '2023-01-01', endDate: '2023-01-02', billerId: 1 };
      component.getFilter = jest.fn().mockReturnValue(payload);
      const blobData = new Blob(['test'], { type: 'application/octet-stream' });
      mockConciliationService.exportReport.mockReturnValue(of(blobData));
      (globalThis as any).URL = {
        createObjectURL: jest.fn().mockReturnValue('blob:url'),
        revokeObjectURL: jest.fn(),
      };
      const clickMock = jest.fn();
      jest.spyOn(document, 'createElement').mockReturnValue({
        set href(val: string) {},
        set download(val: string) {},
        click: clickMock,
        style: {},
      } as any);
      jest.spyOn(document.body, 'appendChild').mockImplementation();
      jest.spyOn(document.body, 'removeChild').mockImplementation();

      component.exportReport('xlsx');

      expect(mockConciliationService.exportReport).toHaveBeenCalledWith({ ...payload, format: 'xlsx' });
      expect(clickMock).toHaveBeenCalled();
      expect(component.loadingData).toBe(false);
    });

    it('debe mostrar error si getFilter retorna undefined', () => {
      component.getFilter = jest.fn().mockReturnValue(undefined);
      (component.filterForm?.get as jest.Mock).mockReturnValue(null);

      component.exportReport('csv');

      expect(mockMessage.error).toHaveBeenCalled();
      expect(component.loadingData).toBe(false);
    });

    it('debe mostrar error si getFilter retorna objeto sin endDate', () => {
      component.getFilter = jest.fn().mockReturnValue({ startDate: '2023-01-01', endDate: null });
      const markAsDirty = jest.fn();
      const setErrors = jest.fn();
      (component.filterForm?.get as jest.Mock).mockReturnValue({ markAsDirty, setErrors });

      component.exportReport('csv');

      expect(markAsDirty).toHaveBeenCalled();
      expect(setErrors).toHaveBeenCalled();
      expect(component.loadingData).toBe(false);
    });

    it('debe mostrar error si getFilter retorna objeto sin startDate', () => {
      component.getFilter = jest.fn().mockReturnValue({ startDate: null, endDate: '2023-01-02' });
      const markAsDirty = jest.fn();
      const setErrors = jest.fn();
      (component.filterForm?.get as jest.Mock).mockReturnValue({ markAsDirty, setErrors });

      component.exportReport('csv');

      expect(markAsDirty).toHaveBeenCalled();
      expect(setErrors).toHaveBeenCalled();
      expect(component.loadingData).toBe(false);
    });
  });
});
