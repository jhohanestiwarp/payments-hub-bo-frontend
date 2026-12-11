import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BaseEntity } from '../../../shared/types';
import { ApiRoutes } from '../../../shared/api-routes';
import { ReadOnlyBaseService } from '../../../shared/service/base/read-only-base.service';
import { TweetNaclHelper } from '../../../shared/helper/encryptor-helper';
import { AppConfigService } from '../../../shared/auth/services/config/config.service';
import { IEnvironment } from '../../../shared/core/interfaces';

export type TssBatch = {
  id: string;
  status: string;
  sentDate: string;
  unipagoId: string;
  lastCheckStatusDate: string;
  lastCheckStatusResult: string;
  batchId: string;
  meta: Record<string, unknown>;
};
export type TssAuthorization = BaseEntity & {
  reference: string;
  suirplusAuthorizationNo: string;
  document: string;
  status: string;
  amount: number;
  batch?: TssBatch;
};

@Injectable({ providedIn: 'root' })
export class TssAuthorizationsService extends ReadOnlyBaseService<TssAuthorization> {
  constructor(
    http: HttpClient,
    tweetNaclHelper: TweetNaclHelper,
    configService: AppConfigService<IEnvironment>
  ) {
    super(http, tweetNaclHelper, configService);
    this.setApiUrl(this.configService.getConfigValue('tssRecaudoApi'));
  }

  override getEndPointUrl(): string {
    return ApiRoutes.tssRecaudo.authorizations.base;
  }
}