import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { AppConfigService } from '../../../auth/services/config/config.service';
import { IEnvironment } from '../../../core/interfaces';
import { TweetNaclHelper } from '../../../helper/encryptor-helper';
import { BaseService } from '../base.service';
import { BaseEntity, GetAllParams, GetPageParams } from '../../../types';
import { PageSizeOptions } from '../../../constants';

type EntityType = BaseEntity & {
  name: string;
};
const testEndpoint = 'test-entity';
class ServiceClass extends BaseService<EntityType> {
  getEndPointUrl() { return testEndpoint; }
};
type ServiceType = ServiceClass;
describe(BaseService.name, () => {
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

  let service: ServiceType;
  beforeEach(() => {
    jest.clearAllMocks();
    service = new ServiceClass(http, tweetNaclHelper, configService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe(BaseService.prototype.constructor.name, () => {
    it('debe asignar propiedades pasadas al constructor', () => {
      expect(service.http).toBe(http);
      expect(service.tweetNaclHelper).toBe(tweetNaclHelper);
      expect(service.configService).toBe(configService);
    });
  });

  describe(BaseService.prototype.create.name, () => {
    it('debe realizar un POST con el payload', () => {
      const httpResp = { data: { id: 1, name: 'A' } };
      http.post.mockReturnValue(of(httpResp));
      jest.spyOn(service, 'prepareRequestBody').mockImplementation();

      const params: Partial<EntityType> = { name: 'A' };
      service.create(params).subscribe((result) => {
        expect(service.prepareRequestBody).toHaveBeenCalledWith(params);
        expect(http.post).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/${testEndpoint}$`)),
          expect.objectContaining(params),
          expect.objectContaining({ headers: { authorization: `bearer ${testAccessToken}` } }),
        );
        expect(result).toEqual(httpResp.data);
      });
    });

    it('debe funcionar con encriptación habilitada', () => {
      const httpResp = { data: 'encrypted-{"id":1,"name":"A"}' };
      http.post.mockReturnValue(of(httpResp));
      service.noEncrypt = false;
      const params: Partial<EntityType> = { name: 'A' };
      service.create(params).subscribe((result) => {
        expect(tweetNaclHelper.encrypt).toHaveBeenCalledWith(params);
        expect(http.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            params: expect.objectContaining({
              data: `encrypted-${JSON.stringify(params)}`,
            }),
          }),
        );
        expect(tweetNaclHelper.decrypt).toHaveBeenCalledWith(httpResp.data);
        expect(result).toEqual({ id: 1, name: 'A' });
      });
    });
  });

  describe(BaseService.prototype.edit.name, () => {
    it('debe realizar un PUT con el payload', () => {
      const httpResp = { data: { id: 1, name: 'A' } };
      http.put.mockReturnValue(of(httpResp));
      jest.spyOn(service, 'prepareRequestURLParams');
      jest.spyOn(service, 'prepareRequestBody').mockImplementation();

      const params: Partial<EntityType> = { id: 1, name: 'A' };
      service.edit(params).subscribe((result) => {
        expect(service.prepareRequestURLParams).toHaveBeenCalledWith({ id: params.id });
        expect(service.prepareRequestBody).toHaveBeenCalledWith(params);
        expect(http.put).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/${testEndpoint}/${params.id}$`)),
          expect.objectContaining(params),
          expect.objectContaining({ headers: { authorization: `bearer ${testAccessToken}` } }),
        );
        expect(result).toEqual(httpResp.data);
      });
    });

    it('debe funcionar con encriptación habilitada', () => {
      const httpResp = { data: 'encrypted-{"id":1,"name":"A"}' };
      http.put.mockReturnValue(of(httpResp));
      service.noEncrypt = false;
      const params: Partial<EntityType> = { id: 1, name: 'A' };
      service.edit(params).subscribe((result) => {
        expect(tweetNaclHelper.encrypt).toHaveBeenCalledWith(params);
        expect(http.put).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/${testEndpoint}/${tweetNaclHelper.encrypt(params.id)}$`)),
          expect.objectContaining({
            params: expect.objectContaining({
              data: `encrypted-${JSON.stringify(params)}`,
            }),
          }),
        );
        expect(tweetNaclHelper.decrypt).toHaveBeenCalledWith(httpResp.data);
        expect(result).toEqual({ id: 1, name: 'A' });
      });
    });
  });

  describe(BaseService.prototype.delete.name, () => {
    it('debe realizar un DELETE', () => {
      const httpResp = { data: { id: 1, name: 'A' } };
      http.delete.mockReturnValue(of(httpResp));
      jest.spyOn(service, 'prepareRequestURLParams');

      const params = { id: 1 };
      service.delete(params.id).subscribe((result) => {
        expect(service.prepareRequestURLParams).toHaveBeenCalledWith({ id: params.id });
        expect(http.delete).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/${testEndpoint}/${params.id}$`)),
          expect.objectContaining({ headers: { authorization: `bearer ${testAccessToken}` } }),
        );
        expect(result).toEqual(httpResp.data);
      });
    });

    it('debe funcionar con encriptación habilitada', () => {
      const httpResp = { data: 'encrypted-{"id":1,"name":"A"}' };
      http.delete.mockReturnValue(of(httpResp));
      service.noEncrypt = false;
      const params = { id: 1 };
      service.delete(params.id).subscribe((result) => {
        expect(tweetNaclHelper.encrypt).toHaveBeenCalledWith(params.id);
        expect(http.delete).toHaveBeenCalledWith(
          expect.stringMatching(new RegExp(`/${testEndpoint}/${tweetNaclHelper.encrypt(params.id)}$`)),
          expect.objectContaining({
            params: { data: `encrypted-${JSON.stringify(params)}` },
            headers: { authorization: `bearer ${testAccessToken}` },
          }),
        );
        expect(tweetNaclHelper.decrypt).toHaveBeenCalledWith(httpResp.data);
        expect(result).toEqual({ id: 1, name: 'A' });
      });
    });
  });

  describe(BaseService.prototype.prepareRequestBody.name, () => {
    it('debe funcionar con parámetro sin valor', () => {
      const result = service.prepareRequestBody(undefined as any);
      expect(result).toEqual({});
    });
    it('debe funcionar con parámetros', () => {
      const params: Partial<EntityType> = {
        id: 1,
        name: 'Test',
      };
      const expectedParams = { ...params };
      const result = service.prepareRequestBody(params);
      expect((result as EntityType).id).toBe(expectedParams['id']);
      expect((result as EntityType).name).toBe(expectedParams['name']);
    });
    it('debe funcionar con encriptación habilitada', () => {
      service.noEncrypt = false;
      const params: Partial<EntityType> = {
        id: 1,
        name: 'Test',
      };
      const expectedParams = {
        data: tweetNaclHelper.encrypt(params)
      };
      const result = service.prepareRequestBody(params);
      expect('data' in result && result['data']).toBe(expectedParams['data']);
    });
  });

  describe(BaseService.prototype.decryptResponse.name, () => {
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
