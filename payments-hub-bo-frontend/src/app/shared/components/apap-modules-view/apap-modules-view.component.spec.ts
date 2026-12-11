import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApapModulesView } from './apap-modules-view.component';

describe('ApapModulesView', () => {
  let component: ApapModulesView;
  let fixture: ComponentFixture<ApapModulesView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApapModulesView ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApapModulesView);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
