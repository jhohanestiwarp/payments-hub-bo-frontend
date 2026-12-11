import { of, throwError } from 'rxjs';
import { NzMessageService } from 'ng-zorro-antd/message';
import { GetPageResponse } from '../../../shared/types';
import { PaymentLogComponent } from '../payment-log.component';
import { PaymentLog, PaymentLogsService } from '../../../shared/service/payment-logs.service';

import * as AngularCommon from '@angular/common';
import localeEsDO from '@angular/common/locales/es-DO';
AngularCommon.registerLocaleData(localeEsDO);

describe(PaymentLogComponent.name, () => {
  let component: PaymentLogComponent;
  let message: jest.Mocked<NzMessageService> = {
    success: jest.fn(),
    warning: jest.fn(),
    error: jest.fn(),
  } as any;
  let service: jest.Mocked<PaymentLogsService> = { getAll: jest.fn(), getPage: jest.fn(), getOne: jest.fn() } as any;;

  beforeEach(() => {
    // Provide minimal mocks for required services
    component = new PaymentLogComponent(
      service,
      { group: jest.fn().mockReturnValue({ reset: jest.fn(), patchValue: jest.fn(), get: jest.fn(), value: {} }) } as any,
      message,
      {} as any,
      { permission: { getMap: jest.fn().mockReturnValue({}) } } as any
    );
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize permissions and defer loading table data', () => {
    jest.useFakeTimers();
    const permissionMock = { getMap: jest.fn().mockReturnValue({ view: true }) };
    const authUserServiceMock = { permission: permissionMock };
    const loadTableDataSpy = jest.spyOn(PaymentLogComponent.prototype, 'loadTableData').mockImplementation();
    const getInitialPageSizeSpy = jest.spyOn(PaymentLogComponent.prototype, 'getInitialPageSize').mockReturnValue(25);

    const component = new PaymentLogComponent(
      { getPage: jest.fn().mockReturnValue({ subscribe: jest.fn() }) } as any,
      { group: jest.fn().mockReturnValue({ reset: jest.fn(), patchValue: jest.fn(), get: jest.fn(), value: {} }) } as any,
      { success: jest.fn(), error: jest.fn() } as any,
      {} as any,
      authUserServiceMock as any
    );

    // Mock window.innerHeight for getInitialPageSize
    Object.defineProperty(window, 'innerHeight', { value: 900, configurable: true });

    component.ngOnInit();

    expect(permissionMock.getMap).toHaveBeenCalled();
    expect(component.permission).toEqual({ view: true });
    expect(component.pageSize).toBe(25);
    expect(loadTableDataSpy).not.toHaveBeenCalled();

    jest.runOnlyPendingTimers();
    expect(loadTableDataSpy).toHaveBeenCalled();

    loadTableDataSpy.mockRestore();
    getInitialPageSizeSpy.mockRestore();
    jest.useRealTimers();
  });

  describe(PaymentLogComponent.prototype.setDefaultFilters.name, () => {
    it('should set today as date filter', () => {
      component.filter = { status: 'completed' };
      component.setDefaultFilters();
      const todayRegex = new RegExp(`^${new Date().toISOString().split('T')[0]}T\\d\\d:\\d\\d:\\d\\d\\.\\d\\d\\dZ$`);
      expect(component.filter).toMatchObject({
        updatedAt: [
          expect.stringMatching(todayRegex),
          expect.stringMatching(todayRegex),
        ],
      });
    });
  });

  describe(PaymentLogComponent.prototype.onClearFilter.name, () => {
    it('should reset filter and reload data', () => {
      jest.spyOn(component, 'setDefaultFilters').mockImplementation();
      jest.spyOn(component, 'onFilter').mockImplementation();
      component.onClearFilter();
      expect(component.setDefaultFilters).toHaveBeenCalled();
      expect(component.onFilter).toHaveBeenCalled();
    });
  });

  describe(PaymentLogComponent.prototype.canFilter.name, () => {
    it('should return false if no filter criteria is set', () => {
      component.filter = {};
      expect(component.canFilter()).toBe(false);
    });
    it('should return true if updatedAt is set', () => {
      component.filter = { updatedAt: ['2024-06-01', '2024-06-01'] };
      expect(component.canFilter()).toBe(true);
    });
    it('should return true if paymentId is set', () => {
      component.filter = { paymentId: 123 };
      expect(component.canFilter()).toBe(true);
    });
    it('should return true if paymentReferenceCode is set', () => {
      component.filter = { paymentReferenceCode: 'ABC123' };
      expect(component.canFilter()).toBe(true);
    });
  });

  describe(PaymentLogComponent.prototype.onFilter.name, () => {
    it('should validate canFilter', () => {
      jest.spyOn(component, 'canFilter').mockReturnValue(false);
      component.pageNo = 2;
      component.onFilter();
      expect(component.pageNo).toBe(2);
      expect(component.canFilter).toHaveBeenCalled();
      expect(component.message.warning).toHaveBeenCalledWith(expect.stringContaining('Debes indicar'));
    });
    it('should set onFilter', () => {
      component.pageNo = 2;
      jest.spyOn(component, 'canFilter').mockReturnValue(true);
      jest.spyOn(component, 'loadTableData').mockImplementation();
      component.onFilter();
      expect(component.pageNo).toBe(1);
      expect(component.loadTableData).toHaveBeenCalled();
    });
  });

  describe(PaymentLogComponent.prototype.loadTableDataParams.name, () => {
    it('should set all filters in params.where when are valid', () => {
      component.filter = {
        updatedAt: ['2024-06-01', '2024-06-01'],
        paymentId: 123,
        paymentReferenceCode: 'ABC123',
        status: 'completed',
      };
      const params = component.loadTableDataParams();
      expect(params.where).toEqual({
        updatedAt: ['2024-06-01', '2024-06-01'],
        payment: { id: 123, referenceCode: 'ABC123' },
        status: 'completed',
      });
    });

    it('should not set params.where when there is no present filter', () => {
      component.filter = {};
      const params = component.loadTableDataParams();
      expect(params.where).toBeUndefined();
    });

    describe('payment filters', () => {
      it('should not set payment object when no payment filters', () => {
        component.filter = { status: 'completed' };
        const params = component.loadTableDataParams();
        expect(params.where).toEqual({
          status: 'completed',
        });
      });
      it('should set payment object when paymentId filter is present', () => {
        component.filter = { paymentId: 123 };
        const params = component.loadTableDataParams();
        expect(params.where).toEqual({
          payment: { id: 123 },
        });
      });
      it('should set payment object when paymentReferenceCode filter is present', () => {
        component.filter = { paymentReferenceCode: 'ABC123' };
        const params = component.loadTableDataParams();
        expect(params.where).toEqual({
          payment: { referenceCode: 'ABC123' },
        });
      });
    });
  });

  describe(PaymentLogComponent.prototype.getEditDetails.name, () => {
    it('should fetch item details for meta content', async () => {
      const itemDetailsMeta = { response: { success: true } };
      const paymentReferenceCode = 'ABC123';
      const itemDetails: PaymentLog = {
        id: 1, paymentId: 123, actionLog: 'Action', status: 'completed',
        meta: JSON.parse(JSON.stringify(itemDetailsMeta)),
        payment: { id: 123, status: 'completed', referenceCode: paymentReferenceCode },
      };
      jest.spyOn(service, 'getOne').mockReturnValue(of(itemDetails));
      const item: PaymentLog = { id: 1 };
      const result = await component.getEditDetails(item);
      expect(service.getOne).toHaveBeenCalledWith(item.id, { relations: component.relations });
      expect(component.itemLoading).toBe(false);
      expect(result).toMatchObject({
        id: 1, paymentId: 123, actionLog: 'Action', status: 'Completado',
        meta: JSON.stringify(itemDetailsMeta, null, 2),
        payment: paymentReferenceCode,
      });
    });
    it('should handle null referenceCode and not status mapping', async () => {
      const itemDetails: PaymentLog = {
        id: 1, paymentId: 123, actionLog: 'Action', status: 'unknown',
        meta: { response: { success: true } },
        payment: { id: 123, status: 'completed', referenceCode: null },
      };
      jest.spyOn(service, 'getOne').mockReturnValue(of(itemDetails));
      const item: PaymentLog = { id: 1 };
      const result = await component.getEditDetails(item);
      expect(result.payment).toBe('');
      expect(result.status).toBe('unknown');
    });
    it('should parse strError in meta if present', async () => {
      const mySavedError = { my: 1, saved: 2, error: 3 };
      const itemDetails: PaymentLog = {
        id: 1, paymentId: 123, actionLog: 'Action', status: 'completed',
        meta: { strError: JSON.stringify(mySavedError) },
        payment: { id: 123, status: 'completed', referenceCode: 'ABC123' },
      };
      jest.spyOn(service, 'getOne').mockReturnValue(of(itemDetails));
      const item: PaymentLog = { id: 1 };
      const result = await component.getEditDetails(item);
      expect(result.meta).toBe(JSON.stringify({ strError: mySavedError }, null, 2));
    });
  });


  describe(PaymentLogComponent.prototype.copyMetaToClipboard.name, () => {
    beforeEach(() => {
      Object.defineProperty(global.navigator, 'clipboard', {
        value: { writeText: jest.fn().mockResolvedValue(undefined) },
        configurable: true
      });
    });
    it('should copy meta content to clipboard and show success message', async () => {
      const metaContent = '{"key":"value"}';
      component.currentItem = { meta: metaContent };
      await component.copyMetaToClipboard();
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(metaContent);
      expect(message.success).toHaveBeenCalledWith('Metadatos copiados al portapapeles');
    });
    it('should show error message while copying to clipboard', async () => {
      const metaContent = '{"key":"value"}';
      component.currentItem = { meta: metaContent };
      jest.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Clipboard error'));
      await component.copyMetaToClipboard();
      expect(message.error).toHaveBeenCalledWith('No se pudo copiar al portapapeles');
    });
  });
});