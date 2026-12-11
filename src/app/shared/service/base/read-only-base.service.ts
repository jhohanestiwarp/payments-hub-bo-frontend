import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, catchError, throwError } from 'rxjs';
import { AppConfigService } from '../../auth/services/config/config.service';
import { IEnvironment } from '../../core/interfaces';
import { TweetNaclHelper } from '../../helper/encryptor-helper';
import { BaseEntity, GetAllParams, GetAllResponse, GetPageParams, GetPageResponse, } from '../../types';
import { PageSizeOptions } from '../../constants';

@Injectable({ providedIn: 'root' })
export abstract class ReadOnlyBaseService<T extends BaseEntity> {
  apiUrl: string = '';
  noEncrypt: boolean = false;

  constructor(
    readonly http: HttpClient,
    readonly tweetNaclHelper: TweetNaclHelper,
    readonly configService: AppConfigService<IEnvironment>
  ) {
    this.apiUrl = this.configService.getConfigValue('api');
    this.noEncrypt = this.configService.getConfigValue('noEncrypt');
    this.decryptResponse = this.decryptResponse.bind(this);
  }

  abstract getEndPointUrl(): string;

  public setApiUrl(apiUrl: string) {
    this.apiUrl = apiUrl;
  }

  public getApiUrlWithEndPoint(): string {
    return `${this.apiUrl}/${this.getEndPointUrl()}`;
  }

  public getHttpHeaders() {
    return new HttpHeaders({
      'Access-Control-Allow-Origin': '*',
      authorization: `bearer ${sessionStorage.getItem('access_token')}`,
      'skip-encryption': `${this.noEncrypt}`
    });
  }

  public getAll(pParams?: GetAllParams<T>): Observable<GetAllResponse<T>> {
    if (!pParams) pParams = {};
    const params = this.prepareRequestQueryParams(pParams);

    const url = `${this.getApiUrlWithEndPoint()}/all`;
    return this.http.get(url, { params, headers: this.getHttpHeaders() })
      .pipe(
        map(this.decryptResponse),
        catchError(error => throwError(() => error.error || error))
      );
  }

  public getPage(pParams?: GetPageParams<T>): Observable<GetPageResponse<T>> {
    if (!pParams) pParams = {};
    if (!pParams.pageNo) pParams.pageNo = 1;
    if (!pParams.pageSize) pParams.pageSize = PageSizeOptions[0];
    const params = this.prepareRequestQueryParams(pParams);

    const url = `${this.getApiUrlWithEndPoint()}`;
    return this.http.get(url, { params, headers: this.getHttpHeaders() })
      .pipe(
        map(this.decryptResponse),
        catchError(error => throwError(() => error.error || error))
      );
  }

  public getOne(id?: number, pParams?: GetAllParams<T>): Observable<T> {
    if (!id) return throwError(() => new Error('ID is required to get one item.'));
    if (!pParams) pParams = {};
    const urlParams = this.prepareRequestURLParams({ id });
    const url = `${this.getApiUrlWithEndPoint()}/${urlParams['id']}`;
    const params = this.prepareRequestQueryParams(pParams);
    return this.http.get(url, { params, headers: this.getHttpHeaders() })
      .pipe(
        map(this.decryptResponse),
        catchError(error => throwError(() => error.error || error))
      );
  }

  public prepareRequestURLParams(urlParams?: Record<string, any>): Record<string, string> {
    if (!urlParams) urlParams = {};
    if (this.noEncrypt) return urlParams;
    for (const key in urlParams) {
      const encryptedValue = this.tweetNaclHelper.encrypt(urlParams[key]);
      urlParams[key] = encodeURIComponent(encryptedValue);
    }
    return urlParams;
  }

  public prepareRequestQueryParams(queryParams?: Record<string, any>): Record<string, string> {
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
    return { data: this.tweetNaclHelper.encrypt(queryParams) };
  }

  public decryptResponse(httpResp: any) {
    let dataResp = httpResp.data;
    if (typeof dataResp === 'string' && !this.noEncrypt) {
      try {
        dataResp = this.tweetNaclHelper.decrypt(dataResp);
      } catch (error) {
        console.error('Error decrypting response data', error);
      }
    }
    return dataResp;
  }

}
