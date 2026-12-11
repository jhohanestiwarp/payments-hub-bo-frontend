import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, catchError, throwError } from 'rxjs';
import { AppConfigService } from '../../auth/services/config/config.service';
import { IEnvironment } from '../../core/interfaces';
import { TweetNaclHelper } from '../../helper/encryptor-helper';
import { BaseEntity, } from '../../types';
import { ReadOnlyBaseService } from './read-only-base.service';

@Injectable({ providedIn: 'root' })
export abstract class BaseService<T extends BaseEntity>
  extends ReadOnlyBaseService<T> {

  constructor(
    http: HttpClient,
    tweetNaclHelper: TweetNaclHelper,
    configService: AppConfigService<IEnvironment>
  ) {
    super(http, tweetNaclHelper, configService);
  }

  public create(item: Partial<T>): Observable<T> {
    const url = `${this.getApiUrlWithEndPoint()}`;
    const reqBody = this.prepareRequestBody(item);
    return this.http.post(url, reqBody, { headers: this.getHttpHeaders() })
      .pipe(
        map(this.decryptResponse),
        catchError(error => throwError(() => error.error || error))
      );
  }

  public edit(item: Partial<T>): Observable<T> {
    const urlParams = this.prepareRequestURLParams({ id: item.id });
    const url = `${this.getApiUrlWithEndPoint()}/${urlParams['id']}`;
    const reqBody = this.prepareRequestBody(item);
    return this.http.put(url, reqBody, { headers: this.getHttpHeaders() })
      .pipe(
        map(this.decryptResponse),
        catchError(error => {
          return throwError(() => error.error || error);
        })
      );
  }

  public delete(id: number): Observable<T> {
    const urlParams = this.prepareRequestURLParams({ id });
    const url = `${this.getApiUrlWithEndPoint()}/${urlParams['id']}`;
    return this.http.delete(url, { headers: this.getHttpHeaders() })
      .pipe(
        map(this.decryptResponse),
        catchError(error => throwError(() => error.error || error))
      );
  }

  public prepareRequestBody(body: Partial<T>) {
    if (!body) body = {} as Partial<T>;
    if (this.noEncrypt) return body;
    return { data: this.tweetNaclHelper.encrypt(body) };
  }

}
