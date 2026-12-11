import { Injectable } from '@angular/core';
import { ApiRoutes } from '../api-routes';
import { BaseEntity } from '../types';
import { BaseService } from './base/base.service';
import { Biller } from './billers.service';
import { Provider } from './providers.service';

export type BillerToProvider = BaseEntity & {
  billerId: number;
  providerId: number;
  providerBillerCode: string;
  orderNo: number;
  isActive: boolean;
  commissionType?: string | null;
  commissionValue?: number;
  allowPartialPayment?: boolean;
  allowOverpayment?: boolean;
  refillMinValue?: number;
  refillMaxValue?: number;
  meta?: Object | string;
  biller?: Biller;
  provider?: Provider;
};

@Injectable({ providedIn: 'root' })
export class BillerToProvidersService extends BaseService<BillerToProvider> {
  override getEndPointUrl(): string {
    return ApiRoutes.billerToProviders.base;
  }
}
