import { Injectable } from '@angular/core';
import { ApiRoutes } from '../api-routes';
import { BaseEntity } from '../types';
import { BaseService } from './base/base.service';
import { Biller } from './billers.service';

export type Category = BaseEntity & {
  code: string;
  description: string;
  orderNo: number;
  isActive: boolean;
  billers?: Biller[];
}

@Injectable({ providedIn: 'root' })
export class CategoriesService extends BaseService<Category> {
  override getEndPointUrl(): string {
    return ApiRoutes.categories.base;
  }
}
