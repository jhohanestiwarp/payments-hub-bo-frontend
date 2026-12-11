import { DateTimeColumnFormat } from '../../constants';
import { AuditFieldsComponent } from './audit-fields.component';

describe('AuditFieldsComponent', () => {
  let component: AuditFieldsComponent;

  beforeEach(async () => {
    component = new AuditFieldsComponent();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeDefined();
  });

  it('debe tener el valor predeterminado de datetimeFormat', () => {
    expect(component.datetimeFormat).toBe(DateTimeColumnFormat);
  });

  it('debe aceptar un valor personalizado para datetimeFormat', () => {
    const customFormat = 'yy-MM-dd HH:mm:ss';
    component.datetimeFormat = customFormat;
    expect(component.datetimeFormat).toBe(customFormat);
  });
});