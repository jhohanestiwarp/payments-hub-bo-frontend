import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TssAuthorizationsComponent } from './tss-authorizations.component';
import { TssAuthorizationsService } from './tss-authorizations.service';

describe('TssAuthorizationsComponent', () => {
  let fixture: ComponentFixture<TssAuthorizationsComponent>;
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
      imports: [TssAuthorizationsComponent],
      providers: [
        {
          provide: TssAuthorizationsService,
          useValue: service,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TssAuthorizationsComponent);
  });

  it('renders the initial view without changing checked values', async () => {
    service.getPage.mockReturnValue(
      of({
        total: 1,
        result: [
          {
            id: '1',
            reference: '123',
            suirplusAuthorizationNo: '456',
            document: '001',
            status: 'completed',
            amount: 100,
          },
        ],
      })
    );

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
});
