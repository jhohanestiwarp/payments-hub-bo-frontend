import { Injectable } from '@angular/core';
import { ApiRoutes } from '../api-routes';
import { BaseEntity } from '../types';
import { BaseService } from './base/base.service';
import { BillerToProvider } from './biller-to-providers.service';

export type Provider = BaseEntity & {
  code: string;
  name: string;
  transactionalAccount: string;
  isActive: boolean;
  adapterEndpointUrl: string;
  meta?: Object | string;
  billerToProviders?: BillerToProvider[];
}

@Injectable({ providedIn: 'root' })
export class ProvidersService extends BaseService<Provider> {
  override getEndPointUrl(): string {
    return ApiRoutes.providers.base;
  }
}
