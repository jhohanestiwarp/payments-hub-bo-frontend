import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApapFooter } from './apap-footer.component';

describe('ApapFooter', () => {
  let component: ApapFooter;
  let fixture: ComponentFixture<ApapFooter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApapFooter]
    }).compileComponents();

    fixture = TestBed.createComponent(ApapFooter);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize title with default value', () => {
    expect(component.title).toBe(
      'Asociación Popular de Ahorros y Préstamos - APAP'
    );
  });

  it('should accept date input', () => {
    component.date = '2026';

    expect(component.date).toBe('2026');
  });

  it('should update date input value', () => {
    component.date = '2025';

    component.date = '2026';

    expect(component.date).toBe('2026');
  });
});