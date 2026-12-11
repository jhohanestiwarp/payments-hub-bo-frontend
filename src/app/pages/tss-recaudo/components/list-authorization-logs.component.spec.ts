import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ListAuthorizationLogsComponent } from './list-authorization-logs.component';
import { TssAuthorizationLogsService } from '../tss-autorizations-logs/tss-authorization-logs.service';

describe('ListAuthorizationLogsComponent', () => {
  let fixture: ComponentFixture<ListAuthorizationLogsComponent>;
  let service: { getPage: jest.Mock };

  beforeEach(async () => {
    service = {
      getPage: jest.fn().mockReturnValue(
        of({
          total: 0,
          result: [],
        })
      ),
    };

    await TestBed.configureTestingModule({
      imports: [ListAuthorizationLogsComponent],
      providers: [
        {
          provide: TssAuthorizationLogsService,
          useValue: service,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ListAuthorizationLogsComponent);
  });

  it('renders the initial view without changing checked values', async () => {
    expect(() => fixture.detectChanges()).not.toThrow();
    await fixture.whenStable();
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(() => fixture.checkNoChanges()).not.toThrow();

    const statusColumn = fixture.componentInstance.columns().find((column) => column.key === 'status');

    expect(statusColumn?.template).toBeDefined();
    expect(service.getPage).toHaveBeenCalledWith({
      pageNo: 1,
      pageSize: 10,
      where: {},
    });
  });

  it('opens details before the modal form is rendered', async () => {
    fixture.detectChanges();

    expect(() =>
      fixture.componentInstance.showModal({
        reference: 'REF-123',
        actionName: 'Authorize',
        status: 'completed',
        authorizationId: 'AUTH-123',
        meta: { payment: { id: 10 } },
        error: '{"code":"E001","message":"Rejected"}',
      })
    ).not.toThrow();

    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.isVisible()).toBe(true);
    expect(fixture.componentInstance.fields()[0].initialValue).toBe('REF-123');
    expect(fixture.componentInstance.fields()[4].initialValue).toBe('{\n  "payment": {\n    "id": 10\n  }\n}');
    expect(fixture.componentInstance.fields()[5].initialValue).toBe('{\n  "code": "E001",\n  "message": "Rejected"\n}');
  });
});
