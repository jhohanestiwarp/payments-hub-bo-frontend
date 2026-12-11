import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { AppConfigService } from '../../../auth/services/config/config.service';
import { IEnvironment } from '../../../core/interfaces';
import { TweetNaclHelper } from '../../../helper/encryptor-helper';
import { BaseEntity, GetAllParams, GetPageParams } from '../../../types';
import { PageSizeOptions } from '../../../constants';
import { ReadOnlyBaseService } from '../read-only-base.service';

type EntityType = BaseEntity & {
  name: string;
};
const testEndpoint = 'test-entity';
class ServiceClass extends ReadOnlyBaseService<EntityType> {
  getEndPointUrl() { return testEndpoint; }
};

describe(ReadOnlyBaseService.name, () => {
  let http: jest.Mocked<HttpClient> = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn()
  } as any;
  let tweetNaclHelper: jest.Mocked<TweetNaclHelper> = {
    encrypt: jest.fn().mockImplementation((data: Record<string, any>) => {
      return `encrypted-${JSON.stringify(data)}`;
    }),
    decrypt: jest.fn().mockImplementation((data: string) => {
      return JSON.parse(data.replace('encrypted-', ''));
    }),
  } as any;
  let testConfig: Partial<IEnvironment> = {
    api: 'https://ut.server.com',
    noEncrypt: true,
  };
  let configService: jest.Mocked<AppConfigService<IEnvironment>> = {
    getConfigValue: jest.fn((key: keyof IEnvironment) => testConfig[key]),
  } as any;
  let testAccessToken = 'test-access-token';
  sessionStorage.setItem('access_token', testAccessToken);

  let service: ServiceClass;
  beforeEach(() => {
    jest.clearAllMocks();
    service = new ServiceClass(http, tweetNaclHelper, configService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe(ReadOnlyBaseService.prototype.constructor.name, () => {
    it('debe asignar apiUrl y noEncrypt desde configuración', () => {
      expect(service.apiUrl).toBe(testConfig.api);
      expect(service.noEncrypt).toBe(testConfig.noEncrypt);
    });
    it('debe reasignar decryptResponse consigo mismo como contexto', () => {
      const bindSpy = jest.spyOn(Function.prototype, 'bind');
      const otherService = new ServiceClass(http, tweetNaclHelper, configService);
      expect(Function.prototype.bind).toHaveBeenCalledWith(otherService);
      expect(otherService.decryptResponse).toBe(bindSpy.mock.results[0].value);
    });
  });

  describe(ReadOnlyBaseService.prototype.getApiUrlWithEndPoint.name, () => {
    it('debe retornar endpoint url correcto', () => {
      expect(service.getApiUrlWithEndPoint()).toBe(`${testConfig.api}/${testEndpoint}`);
    });
  });

  describe(ReadOnlyBaseService.prototype.getHttpHeaders.name, () => {
    it('debe incluir encabezados requeridos', () => {
      const headers = service.getHttpHeaders();
      expect(headers.get('Access-Control-Allow-Origin')).toBe('*');
      expect(headers.get('authorization')).toBe(`bearer ${testAccessToken}`);
    });
  });

  describe(ReadOnlyBaseService.prototype.getAll.name, () => {
    it('debe funcionar sin parámetros', () => {
      const httpResp = { data: { total: 2, result: [{ id: 1, name: 'A' }, { id: 2, name: 'B' }] } };
      http.get.mockReturnValue(of(httpResp));

      service.getAll().subscribe((result) => {
        expect(http.get).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/${testEndpoint}/all$`)),
          expect.objectContaining({
            params: expect.any(Object),
            headers: expect.objectContaining({
              authorization: `bearer ${testAccessToken}`
            })
          }),
        );
        expect(result).toEqual(httpResp.data);
      });
    });

    it('debe funcionar con parámetros', () => {
      const httpResp = { data: { total: 1, result: [{ id: 1, name: 'A' }] } };
      http.get.mockReturnValue(of(httpResp));
      jest.spyOn(service, 'prepareRequestQueryParams').mockImplementation();

      const params: GetAllParams<EntityType> = { where: { name: 'A' } };
      service.getAll(params).subscribe((result) => {
        expect(service.prepareRequestQueryParams).toHaveBeenCalledWith(params);
        expect(http.get).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            params: expect.objectContaining({
              where: expect.objectContaining({ name: 'A' }),
            }),
          }),
        );
        expect(result).toEqual(httpResp.data);
      });
    });

    it('debe funcionar con encriptación habilitada', () => {
      const httpResp = { data: 'encrypted-{"total":1,"result":[{"id":1,"name":"A"}]}' };
      http.get.mockReturnValue(of(httpResp));
      service.noEncrypt = false;
      const params: GetAllParams<EntityType> = { where: { name: 'A' } };
      service.getAll(params).subscribe((result) => {
        expect(tweetNaclHelper.encrypt).toHaveBeenCalledWith(params);
        expect(http.get).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            params: expect.any(Object),
            headers: expect.objectContaining({
              authorization: `bearer ${testAccessToken}`
            })
          }),
        );
        expect(tweetNaclHelper.decrypt).toHaveBeenCalledWith(httpResp.data);
        expect(result).toEqual({ total: 1, result: [{ id: 1, name: 'A' }] });
      });
    });
  });

  describe(ReadOnlyBaseService.prototype.getPage.name, () => {
    it('debe funcionar sin parámetros', () => {
      const httpResp = { data: { total: 1, pageNo: 1, pageSize: 10, result: [{ id: 1, name: 'A' }], } };
      http.get.mockReturnValue(of(httpResp));

      service.getPage().subscribe((result) => {
        expect(http.get).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/${testEndpoint}$`)),
          expect.objectContaining({
            params: expect.objectContaining({
              pageNo: 1,
              pageSize: PageSizeOptions[0],
            }),
            headers: expect.objectContaining({
              authorization: `bearer ${testAccessToken}`
            })
          }),
        );
        expect(result).toEqual(httpResp.data);
      });
    });

    it('debe funcionar con parámetros', () => {
      const httpResp = { data: { total: 1, pageNo: 2, pageSize: 5, result: [{ id: 1, name: 'A' }], } };
      http.get.mockReturnValue(of(httpResp));
      jest.spyOn(service, 'prepareRequestQueryParams').mockImplementation();

      const params: GetPageParams<EntityType> = { where: { name: 'A' }, pageNo: 2, pageSize: 5 };
      service.getPage(params).subscribe((result) => {
        expect(service.prepareRequestQueryParams).toHaveBeenCalledWith(params);
        expect(http.get).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            params: expect.objectContaining({
              pageNo: 2,
              pageSize: 5,
              where: expect.objectContaining({ name: 'A' }),
            }),
          }),
        );
        expect(result).toEqual(httpResp.data);
      });
    });

    it('debe funcionar con encriptación habilitada', () => {
      const httpResp = { data: 'encrypted-{"total":1,"pageNo":2,"pageSize":5,"result":[{"id":1,"name":"A"}]}' };
      http.get.mockReturnValue(of(httpResp));
      service.noEncrypt = false;
      const params: GetPageParams<EntityType> = { pageNo: 2, pageSize: 5, where: { name: 'A' } };
      service.getPage(params).subscribe((result) => {
        expect(tweetNaclHelper.encrypt).toHaveBeenCalledWith(params);
        expect(http.get).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            params: expect.objectContaining({
              data: `encrypted-${JSON.stringify(params)}`,
            }),
          }),
        );
        expect(tweetNaclHelper.decrypt).toHaveBeenCalledWith(httpResp.data);
        expect(result).toEqual({ total: 1, pageNo: 2, pageSize: 5, result: [{ id: 1, name: 'A' }] });
      });
    });
  });

  describe(ReadOnlyBaseService.prototype.prepareRequestURLParams.name, () => {
    it('debe funcionar sin parámetros', () => {
      const result = service.prepareRequestURLParams();
      expect(result).toEqual({});
    });
    it('debe funcionar con parámetros', () => {
      const params: Record<string, any> = { id: 1, client_id: '123-456' };
      const result = service.prepareRequestURLParams(params);
      for (const key in params) {
        expect(result[key]).toBe(params[key]);
      }
    });
    it('debe funcionar con encriptación habilitada', () => {
      service.noEncrypt = false;
      const params: Record<string, any> = { id: 1, client_id: '123-456' };
      const expectedParams = { ...params };
      const result = service.prepareRequestURLParams(params);
      for (const key in params) {
        const encryptedValue = tweetNaclHelper.encrypt(expectedParams[key]);
        expect(result[key]).toBe(encodeURIComponent(encryptedValue));
      }
    });
  });

  describe(ReadOnlyBaseService.prototype.prepareRequestQueryParams.name, () => {
    it('debe funcionar sin parámetros', () => {
      const result = service.prepareRequestQueryParams();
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
      const result = service.prepareRequestQueryParams(params);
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
      service.noEncrypt = false;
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
        data: tweetNaclHelper.encrypt({
          object: '{"name":"A","child":{"age":3}}',
          number: '0',
          number2: '2',
          string: 'test',
          string2: 'test',
          boolean: 'false',
        })
      };
      const result = service.prepareRequestQueryParams(params);
      expect(result['data']).toBe(expectedParams['data']);
    });
  });

  describe(ReadOnlyBaseService.prototype.decryptResponse.name, () => {
    it('debe retornar data objeto igual con la encriptación deshabilitada', () => {
      service.noEncrypt = true;
      const httpResp = { data: { id: 1, name: 'A' } };
      const result = service.decryptResponse(httpResp);
      expect(result).toEqual(httpResp.data);
    });
    it('debe retornar data string igual con la encriptación deshabilitada', () => {
      service.noEncrypt = true;
      const httpResp = { data: JSON.stringify({ id: 1, name: 'A' }) };
      const result = service.decryptResponse(httpResp);
      expect(result).toEqual(httpResp.data);
    });
    it('debe retornar data objeto igual con la encriptación habilitada', () => {
      service.noEncrypt = false;
      const httpResp = { data: { id: 1, name: 'A' } };
      const result = service.decryptResponse(httpResp);
      expect(result).toEqual(httpResp.data);
    });
    it('debe retornar data string desencriptada con la encriptación habilitada', () => {
      service.noEncrypt = false;
      const respData = { id: 1, name: 'A' };
      const httpResp = { data: tweetNaclHelper.encrypt(respData) };
      const result = service.decryptResponse(httpResp);
      expect(result).toEqual(respData);
    });

    it('debe manejar error de desencriptación y retornar string original', () => {
      jest.spyOn(console, 'error').mockImplementation();
      service.noEncrypt = false;
      const encryptedData = 'encrypted-invalid-json';
      const httpResp = { data: encryptedData };
      const result = service.decryptResponse(httpResp);
      expect(console.error).toHaveBeenCalled();
      expect(result).toBe(encryptedData);
    });
  });

});
