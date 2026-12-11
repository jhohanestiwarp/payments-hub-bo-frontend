import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { ApiRoutes } from "../../../shared/api-routes";
import { AppConfigService } from "../../../shared/auth/services/config/config.service";
import { IEnvironment } from "../../../shared/core/interfaces";
import { TweetNaclHelper } from "../../../shared/helper/encryptor-helper";
import { ReadOnlyBaseService } from "../../../shared/service/base/read-only-base.service";
import { BaseEntity } from "../../../shared/types";

export type TssAuthorizationLog =  BaseEntity &{
  reference: string;
  actionName: string;
  status: string;
  authorizationId: string;
  meta: unknown;
  error: string;
};

@Injectable({ providedIn: 'root' })
export class TssAuthorizationLogsService extends ReadOnlyBaseService<TssAuthorizationLog> {
  constructor(
    http: HttpClient,
    tweetNaclHelper: TweetNaclHelper,
    configService: AppConfigService<IEnvironment>
  ) {
    super(http, tweetNaclHelper, configService);
    this.setApiUrl(this.configService.getConfigValue('tssRecaudoApi'));
  }

  override getEndPointUrl(): string {
    return ApiRoutes.tssRecaudo.authorizationsLogs.base;
  }
}