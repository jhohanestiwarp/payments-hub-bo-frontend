import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ApiRoutes } from '../../../shared/api-routes';
import { AppConfigService } from '../../../shared/auth/services/config/config.service';
import { IEnvironment } from '../../../shared/core/interfaces/environment.interface';
import { TweetNaclHelper } from '../../../shared/helper/encryptor-helper';
import { BaseEntity } from '../../../shared/types';

export type ReportFormat = 'csv' | 'xlsx' | 'xls';
export type Conciliation = BaseEntity & {
  transactionType?: string;
  channelId?: string;
  channel?: string;
  date?: Date;
  status?: string;
  categoryId?: number;
  category?: string;
  identificationType?: string;
  identificationNumber?: string;
  user?: string;
  sourceAccount?: string;
  sourceAccountType?: string;
  amount?: number;
  contractId?: string;
  billerId?: number;
  billerName?: string;
  amountFees?: number;
  transactionFT?: string;
};
export interface GetConciliationPaginatedParams {
  pageNo?: number;
  pageSize?: number;
  billerId?: number;
  categoryId?: number[];
  startDate?: string;
  endDate?: string;
}

@Injectable({ providedIn: 'root' })
export class ConciliationService {
  private apiUrl: string = '';
  private noEncrypt: boolean = false;

  constructor(
    private httpCli: HttpClient,
    private readonly tweetNacl: TweetNaclHelper,
    private readonly configServ: AppConfigService<IEnvironment>
  ) {
    this.apiUrl = this.configServ.getConfigValue('api');
    this.noEncrypt = this.configServ.getConfigValue('noEncrypt');
  }

  private getEndPointUrl(): string {
    return `${this.apiUrl}/${ApiRoutes.conciliations.base}`;
  }

  private getHttpHeaders() {
    return new HttpHeaders({
      'Access-Control-Allow-Origin': '*',
      authorization: `bearer ${sessionStorage.getItem('access_token')}`,
    });
  }

  private prepareRequestQueryParams(queryParams?: Record<string, any>): Record<string, string> {
    if (!queryParams) queryParams = {};
    /* como los QueryParams navegan como tipo string evitamos el [object Object] de una autoconversión con .toString()  */
    for (const key in queryParams) {
      if (typeof queryParams[key] === 'string' || queryParams[key] instanceof String) {
        /* ignora valores string, para evitar cambios de `strValue` por `"strValue"` */
        continue;
      } else if (queryParams[key] === undefined || queryParams[key] === null) {
        delete queryParams[key];
      } else {
        queryParams[key] = JSON.stringify(queryParams[key]);
      }
    };
    if (this.noEncrypt) return queryParams;
    return { data: this.tweetNacl.encrypt(queryParams) };
  }

  private decryptResponse() {
    return map((resp: any) => {
      let data = resp.data;
      if (typeof data === 'string') {
        try {
          data = this.tweetNacl.decrypt(resp.data);
        } catch (error) {
          console.error('Error decrypting response data', error);
        }
      }
      return data;
    });
  }

  public getPaginated(
    pParams: GetConciliationPaginatedParams = {
      pageNo: 1,
      pageSize: 10,
    }
  ) {
    const params = this.prepareRequestQueryParams(pParams);
    const url = `${this.getEndPointUrl()}/paginated`;
    return this.httpCli.get(url, { params, headers: this.getHttpHeaders() }).pipe(this.decryptResponse());
  }

  public exportReport(pParams: {
    billerId?: number;
    categoryId?: number[];
    startDate: string;
    endDate: string;
    format: ReportFormat;
  }) {
    const params = this.prepareRequestQueryParams(pParams);
    const url = `${this.getEndPointUrl()}/export`;
    return this.httpCli.get(url, { params, headers: this.getHttpHeaders(), responseType: 'blob' });
  }
}
