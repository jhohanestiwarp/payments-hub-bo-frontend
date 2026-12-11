import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApapHeader } from './apap-header.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';


describe('ApapHeader', () => {
  let component: ApapHeader;
  let fixture: ComponentFixture<ApapHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApapHeader],
      imports: [NzDrawerModule, NzAvatarModule, NzDropDownModule],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ApapHeader);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should emit initial values', () => {
      component.isExpand = true;
      component.isFolded = false;

      const expandSpy = jest.spyOn(component.isExpandChange, 'emit');

      const foldedSpy = jest.spyOn(component.isFoldedChange, 'emit');

      component.ngOnInit();

      expect(expandSpy).toHaveBeenCalledWith(true);
      expect(foldedSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onLogoutClick', () => {
    it('should emit logout event', () => {
      const spy = jest.spyOn(component.onLogout, 'emit');

      component.onLogoutClick();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('onSettingClick', () => {
    it('should emit setting event', () => {
      const spy = jest.spyOn(component.onSetting, 'emit');

      component.onSettingClick();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('toggleFold', () => {
    it('should toggle isFolded from false to true', () => {
      component.isFolded = false;

      const spy = jest.spyOn(component.isFoldedChange, 'emit');

      component.toggleFold();

      expect(component.isFolded).toBe(true);
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should toggle isFolded from true to false', () => {
      component.isFolded = true;

      const spy = jest.spyOn(component.isFoldedChange, 'emit');

      component.toggleFold();

      expect(component.isFolded).toBe(false);
      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('toggleExpand', () => {
    it('should expand panel and emit changes', () => {
      component.isExpand = false;
      component.isFolded = true;

      const expandSpy = jest.spyOn(component.isExpandChange, 'emit');

      const foldedSpy = jest.spyOn(component.isFoldedChange, 'emit');

      component.toggleExpand();

      expect(component.isExpand).toBe(true);
      expect(component.isFolded).toBe(false);

      expect(expandSpy).toHaveBeenCalledWith(true);
      expect(foldedSpy).toHaveBeenCalledWith(false);
    });

    it('should collapse panel and emit changes', () => {
      component.isExpand = true;
      component.isFolded = false;

      const expandSpy = jest.spyOn(component.isExpandChange, 'emit');

      const foldedSpy = jest.spyOn(component.isFoldedChange, 'emit');

      component.toggleExpand();

      expect(component.isExpand).toBe(false);
      expect(component.isFolded).toBe(false);

      expect(expandSpy).toHaveBeenCalledWith(false);
      expect(foldedSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('quickViewToggle', () => {
    it('should toggle quick view from false to true', () => {
      component.quickViewVisible = false;

      const spy = jest.spyOn(component.quickViewVisibleChange, 'emit');

      component.quickViewToggle();

      expect(component.quickViewVisible).toBe(true);
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should toggle quick view from true to false', () => {
      component.quickViewVisible = true;

      const spy = jest.spyOn(component.quickViewVisibleChange, 'emit');

      component.quickViewToggle();

      expect(component.quickViewVisible).toBe(false);
      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('inputs', () => {
    it('should accept user input', () => {
      component.user = {
        fullName: 'Jose Isaias Maldonado',
        username: 'jmaldonado',
        imageSrc: 'user.png',
        role: 'ADMIN',
      };

      expect(component.user.fullName).toBe('Jose Isaias Maldonado');
    });

    it('should accept images input', () => {
      component.images = {
        logo: 'logo.svg',
        icon: 'icon.svg',
        menu: 'menu.svg',
        module: 'module.svg',
      };

      expect(component.images.logo).toBe('logo.svg');
      expect(component.images.icon).toBe('icon.svg');
      expect(component.images.menu).toBe('menu.svg');
      expect(component.images.module).toBe('module.svg');
    });
  });
});
