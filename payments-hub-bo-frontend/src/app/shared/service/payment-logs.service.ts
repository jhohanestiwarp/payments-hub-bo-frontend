import { Injectable } from '@angular/core';
import { ApiRoutes } from '../api-routes';
import { BaseEntity } from '../types';
import { BaseService } from './base/base.service';
import { Payment } from './payment.service';

export type PaymentLog = BaseEntity & {
  paymentId?: number;
  actionLog?: string;
  status?: string;
  meta?: string | Record<string, any>;
  payment?: Payment;
};

@Injectable({ providedIn: 'root' })
export class PaymentLogsService extends BaseService<PaymentLog> {
  override getEndPointUrl(): string {
    return ApiRoutes.paymentLogs.base;
  }
}
