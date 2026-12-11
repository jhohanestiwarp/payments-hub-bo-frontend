import { ConciliationService, GetConciliationPaginatedParams } from '../conciliation.service';
import { HttpClient } from '@angular/common/http';
import { AppConfigService } from '../../../../shared/auth/services/config/config.service';
import { TweetNaclHelper } from '../../../../shared/helper/encryptor-helper';
import { of, throwError } from 'rxjs';
import { ApiRoutes } from '../../../../shared/api-routes';
import { IEnvironment } from 'src/app/shared/core/interfaces';

describe('ConciliationService', () => {
  let service: ConciliationService;
  let httpCli: jest.Mocked<HttpClient>;
  let tweetNacl: jest.Mocked<TweetNaclHelper>;
  let configServ: jest.Mocked<AppConfigService<any>>;

  const apiUrl = 'http://fake-api';
  const accessToken = 'fake-token';

  beforeEach(() => {
    jest.clearAllMocks();

    httpCli = {
      get: jest.fn(),
    } as any;


    tweetNacl = {
      encrypt: jest.fn().mockImplementation((data: Record<string, any>) => {
        return `encrypted-${JSON.stringify(data)}`;
      }),
      decrypt: jest.fn().mockImplementation((data: string) => {
        return JSON.parse(data.replace('encrypted-', ''));
      }),
    } as any;

    configServ = {
      getConfigValue: jest.fn().mockReturnValue(apiUrl),
    } as any;
    let testConfig: Partial<IEnvironment> = {
      api: apiUrl,
      noEncrypt: true,
    };
    configServ = {
      getConfigValue: jest.fn((key: keyof IEnvironment) => testConfig[key]),
    } as any;

    Object.defineProperty(window, 'sessionStorage', {
      value: {
        getItem: jest.fn().mockImplementation((key) => (key === 'access_token' ? accessToken : null)),
      },
      writable: true,
    });

    service = new ConciliationService(httpCli, tweetNacl, configServ);
  });
  afterEach(() => {
    jest.resetAllMocks();
    jest.restoreAllMocks();
  });

  describe('getEndPointUrl', () => {
    it('debe retornar el endpoint correcto', () => {
      // Act
      const endpoint = service['getEndPointUrl']();
      // Assert
      expect(endpoint).toBe(`${apiUrl}/${ApiRoutes.conciliations.base}`);
    });
  });

  describe('getHttpHeaders', () => {
    it('debe incluir encabezados requeridos', () => {
      const headers = service['getHttpHeaders']();
      expect(headers.get('Access-Control-Allow-Origin')).toBe('*');
      expect(headers.get('authorization')).toBe(`bearer ${accessToken}`);
    });
  });

  describe('prepareRequestQueryParams', () => {
    it('debe funcionar sin parámetros', () => {
      const result = service['prepareRequestQueryParams']();
      expect(result).toEqual({});
    });
    it('debe funcionar con parámetros', () => {
      const params: Record<string, any> = {
        object: { name: 'A', child: { age: 3 } },
        number: 0,
        number2: Number(2),
        string: 'test',
        string2: String('test'),
        boolean: false,
        nullValue: null,
        undefinedValue: undefined,
      };
      const expectedParams = {
        object: '{"name":"A","child":{"age":3}}',
        number: '0',
        number2: '2',
        string: 'test',
        string2: 'test',
        boolean: 'false',
      };
      const result = service['prepareRequestQueryParams'](params);
      expect(result['object']).toBe(expectedParams['object']);
      expect(result['number']).toBe(expectedParams['number']);
      expect(result['number2']).toBe(expectedParams['number2']);
      expect(result['string']).toBe(expectedParams['string']);
      expect(result['string2']).toBe(expectedParams['string2']);
      expect(result['boolean']).toBe(expectedParams['boolean']);
      expect(result).not.toHaveProperty('nullValue');
      expect(result).not.toHaveProperty('undefinedValue');
    });
    it('debe funcionar con encriptación habilitada', () => {
      (service as any)['noEncrypt'] = false;
      const params: Record<string, any> = {
        object: { name: 'A', child: { age: 3 } },
        number: 0,
        number2: Number(2),
        string: 'test',
        string2: String('test'),
        boolean: false,
        nullValue: null,
        undefinedValue: undefined,
      };
      const expectedParams = {
        data: service['tweetNacl'].encrypt({
          object: '{"name":"A","child":{"age":3}}',
          number: '0',
          number2: '2',
          string: 'test',
          string2: 'test',
          boolean: 'false',
        })
      };
      const result = service['prepareRequestQueryParams'](params);
      expect(result['data']).toBe(expectedParams['data']);
    });
  });

  describe('decryptResponse', () => {
    it('debe desencriptar datos de tipo string', (done) => {
      // Arrange
      const decrypted = { foo: 'bar' };
      tweetNacl.decrypt.mockReturnValue(decrypted);
      const resp = { data: 'encrypted-string' };
      const operator = (service as any).decryptResponse();
      // Act
      of(resp)
        .pipe(operator)
        .subscribe((result: any) => {
          // Assert
          expect(tweetNacl.decrypt).toHaveBeenCalledWith('encrypted-string');
          expect(result).toBe(decrypted);
          done();
        });
    });

    it('debe retornar los datos tal cual si no es una cadena', (done) => {
      // Arrange
      const resp = { data: { foo: 'bar' } };
      const operator = service['decryptResponse']();
      // Act
      of(resp)
        .pipe(operator)
        .subscribe((result: any) => {
          // Assert
          expect(tweetNacl.decrypt).not.toHaveBeenCalled();
          expect(result).toEqual({ foo: 'bar' });
          done();
        });
    });

    it('debe manejar errores de desencriptación de manera elegante', (done) => {
      // Arrange
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => { });
      tweetNacl.decrypt.mockImplementation(() => {
        throw new Error('fail');
      });
      const resp = { data: 'bad-encrypted' };
      const operator = service['decryptResponse']();
      // Act
      of(resp)
        .pipe(operator)
        .subscribe((result: any) => {
          // Assert
          expect(result).toBe('bad-encrypted');
          expect(consoleErrorSpy).toHaveBeenCalledWith('Error decrypting response data', expect.any(Error));
          consoleErrorSpy.mockRestore();
          done();
        });
    });
  });

  describe('getPaginated', () => {
    it('debe funcionar sin parámetros', () => {
      // Arrange
      jest.spyOn(service as any, 'getHttpHeaders');
      jest.spyOn(service as any, 'prepareRequestQueryParams');
      jest.spyOn(service as any, 'decryptResponse');
      const httpResp = { data: { total: 1, pageNo: 1, pageSize: 10, result: [{ id: 1 }], } };
      httpCli.get.mockReturnValue(of(httpResp));

      // Act
      service.getPaginated().subscribe((result) => {
        // Assert
        expect(service['prepareRequestQueryParams']).toHaveBeenCalledWith(
          expect.objectContaining({ pageNo: 1, pageSize: 10 })
        );
        expect(service['getHttpHeaders']).toHaveBeenCalled();
        expect(service['decryptResponse']).toHaveBeenCalled();
        expect(httpCli.get).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/paginated$`)),
          expect.objectContaining({
            headers: expect.objectContaining({
              authorization: accessToken
            }),
            params: expect.objectContaining({
              pageNo: 1,
              pageSize: 10,
            }),
          }),
        );
        expect(result).toEqual(httpResp.data);
      });
    });

    it('debe funcionar con parámetros', () => {
      // Arrange
      jest.spyOn(service as any, 'prepareRequestQueryParams');
      jest.spyOn(service as any, 'getHttpHeaders');
      jest.spyOn(service as any, 'decryptResponse');
      const httpResp = { data: { total: 1, pageNo: 2, pageSize: 5, result: [{ id: 1 }], } };
      httpCli.get.mockReturnValue(of(httpResp));

      // Act
      const params: GetConciliationPaginatedParams = {
        pageNo: 2,
        pageSize: 5,
        billerId: 1,
        startDate: '2023-01-01',
        endDate: '2023-01-31',
      };
      service.getPaginated(params).subscribe((result) => {
        // Assert
        expect(service['prepareRequestQueryParams']).toHaveBeenCalledWith(params);
        expect(service['getHttpHeaders']).toHaveBeenCalled();
        expect(service['decryptResponse']).toHaveBeenCalled();
        expect(httpCli.get).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/paginated$`)),
          expect.objectContaining({
            headers: expect.objectContaining({
              authorization: accessToken
            }),
            params: expect.objectContaining({
              pageNo: 2,
              pageSize: 5,
              billerId: 1,
              startDate: '2023-01-01',
              endDate: '2023-01-31',
            }),
          }),
        );
        expect(result).toEqual(httpResp.data);
      });
    });

    it('debe funcionar con encriptación habilitada', () => {
      // Arrange
      const httpResp = { data: 'encrypted-{"total":1,"pageNo":2,"pageSize":5,"result":[{"id":1}]}' };
      httpCli.get.mockReturnValue(of(httpResp));
      service['noEncrypt'] = false;
      // Act
      const params: GetConciliationPaginatedParams = {
        pageNo: 2,
        pageSize: 5,
        billerId: 1,
        startDate: '2023-01-01',
        endDate: '2023-01-31',
      };
      service.getPaginated(params).subscribe((result) => {
        // Assert
        expect(tweetNacl.encrypt).toHaveBeenCalledWith(params);
        expect(httpCli.get).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/paginated$`)),
          expect.objectContaining({
            headers: expect.objectContaining({
              authorization: accessToken
            }),
            params: expect.objectContaining({
              data: `encrypted-${JSON.stringify(params)}`,
            }),
          }),
        );
        expect(tweetNacl.decrypt).toHaveBeenCalledWith(httpResp.data);
        expect(result).toEqual({ total: 1, pageNo: 2, pageSize: 5, result: [{ id: 1 }] });
      });
    });

    it('debe propagar errores http', () => {
      // Arrange
      const httpError = new Error('HTTP error');
      httpCli.get.mockReturnValue(throwError(() => httpError));
      // Act & Assert
      service.getPaginated().subscribe({
        error: (error) => {
          expect(error).toBe(httpError);
        },
      });
    });
  });

  describe('exportReport', () => {
    it('debe llamar a httpCli.get con la url, params y responseType blob correctos', () => {
      // Arrange
      jest.spyOn(service as any, 'prepareRequestQueryParams');
      jest.spyOn(service as any, 'getHttpHeaders');
      httpCli.get.mockReturnValue(of(new Blob()));
      // Act
      const params = { billerId: 1, startDate: '2023-01-01', endDate: '2023-01-31', format: 'csv' as const };
      service.exportReport(params).subscribe(result => {
        // Assert
        expect(service['prepareRequestQueryParams']).toHaveBeenCalledWith(params);
        expect(service['getHttpHeaders']).toHaveBeenCalled();
        expect(httpCli.get).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/export$`)),
          expect.objectContaining({
            headers: expect.objectContaining({
              authorization: accessToken
            }),
            params: expect.objectContaining({
              pageNo: 2,
              pageSize: 5,
              billerId: 1,
              startDate: '2023-01-01',
              endDate: '2023-01-31',
            }),
          }),
        );
      });
    });

    it('debe propagar errores http', (done) => {
      // Arrange
      const httpError = new Error('HTTP error');
      httpCli.get.mockReturnValue(throwError(() => httpError));
      // Act & Assert
      service.exportReport({ billerId: 1, startDate: '2023-01-01', endDate: '2023-01-31', format: 'csv' }).subscribe({
        error: (error) => {
          expect(error).toBe(httpError);
          done();
        },
      });
    });
  });
});
