import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, isDevMode } from '@angular/core';
import { catchError, map, throwError } from 'rxjs';
import { IEnvironment } from '../../../../shared/core/interfaces';
import { CustomValidators } from '../../../../shared/core/validators/custom.validators';

@Injectable({
  providedIn: 'root',
})
export class AppConfigService<T extends IEnvironment> {
  private config: T | null = null;
  constructor(@Inject(HttpClient) private http: HttpClient) { }

  getConfigValue<K extends keyof T>(key: K): T[K] {
    if (!this.config) {
      throw new Error('Configuracion no cargada');
    }
    return this.config[key];
  }

  getConfigChildValue<K extends keyof T, C extends keyof T[K]>(key: K, child: C): T[K][C] {
    if (!this.config) {
      throw new Error('Configuracion no cargada');
    }
    const parent = this.config[key];
    if (typeof parent !== 'object' || parent === null) {
      throw new Error(`Config key '${String(key)}' is not an object`);
    }
    return parent[child];
  }

  configReq?: Promise<any> = undefined;
  public async loadConfig() {
    try {
      if (!this.config) {
        const configFileName = isDevMode() ? 'dev.json' : 'config.json';
        if (!this.configReq) {
          this.configReq = this.http
            .get(`./assets/config/${configFileName}`)
            .pipe(
              map((res: any) => res as T),
              catchError(this.handleConfigError)
            )
            .toPromise();
        }
        const result: any = await this.configReq;
        this.config = result;
        CustomValidators.setConfig(this.config);
      }
      return this.config;
    } catch (e) {
      console.warn('La configuracion no se pudo cargar, usando valores disponibles', e);
      return this.config;
    }
  }
  async getConfig() {
    await this.loadConfig();
    return this.config;
  }

  isOnSecureMode() {
    return window.location.protocol === 'https:';
  }

  private handleConfigError(error: any) {
    console.error('Error consultando la configuraci\u00F3n:', error);
    return throwError('Error consultando la configuraci\u00F3n');
  }
}
