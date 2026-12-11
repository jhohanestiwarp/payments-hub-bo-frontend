import { Injectable } from '@angular/core';
import { ApiRoutes } from '../api-routes';
import { BaseEntity } from '../types';
import { BaseService } from './base/base.service';
import { Category } from './categories.service';
import { BillerToProvider } from './biller-to-providers.service';

export type Biller = BaseEntity & {
  code: string;
  description: string;
  categoryId: number;
  category?: Category;
  orderNo: number;
  isActive: boolean;
  forIndividuals: boolean;
  forBusinesses: boolean;
  contractLabel?: string;
  contractValidator?: string;
  refillOnly?: boolean;
  meta?: Object | string;
  billerToProviders?: BillerToProvider[];
};

@Injectable({ providedIn: 'root' })
export class BillersService extends BaseService<Biller> {
  override getEndPointUrl(): string {
    return ApiRoutes.billers.base;
  }
}
