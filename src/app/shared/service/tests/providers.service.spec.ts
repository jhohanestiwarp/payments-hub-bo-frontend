import { ApiRoutes } from '../../api-routes';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppConfigService } from '../../auth/services/config/config.service';
import { IEnvironment } from '../../core/interfaces';
import { ProvidersService } from '../providers.service';

const apiRoutesName = 'providers';
const ServiceClass = ProvidersService;
type ServiceType = ProvidersService;
describe(ServiceClass.name, () => {
  let service: ServiceType;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: AppConfigService<IEnvironment>, useValue: { getConfigValue: (key: string) => key } },
        ServiceClass,
      ]
    });
    service = TestBed.inject(ServiceClass);
  });

  it('should be created', () => {
    expect(service).toBeInstanceOf(ServiceClass);
  });

  it('should return correct endpoint url', () => {
    expect(service.getEndPointUrl()).toBe(ApiRoutes[apiRoutesName].base);
  });
});