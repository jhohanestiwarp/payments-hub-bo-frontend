import { Injectable } from '@angular/core';
import { ApiRoutes } from '../api-routes';
import { BaseEntity } from '../types';
import { BaseService } from './base/base.service';

export type Payment = BaseEntity & {
  id?: number;
  channelId?: string;
  status?: string;
  referenceCode?: string | null;
};

@Injectable({ providedIn: 'root' })
export class PaymentService extends BaseService<Payment> {
  override getEndPointUrl(): string {
    return ApiRoutes.payments.base;
  }
}

