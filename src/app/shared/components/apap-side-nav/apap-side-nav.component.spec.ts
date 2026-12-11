import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApapSideNav } from './apap-side-nav.component';

describe('ApapSideNav', () => {
  let component: ApapSideNav;
  let fixture: ComponentFixture<ApapSideNav>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApapSideNav]
    })
      .overrideComponent(ApapSideNav, {
        set: {
          template: ''
        }
      })
      .compileComponents();

    fixture = TestBed.createComponent(ApapSideNav);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('closeMobileMenu', () => {
    it('should close menu on mobile screen', () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 768
      });

      component.isFolded = true;
      component.isExpand = true;

      const foldedSpy = jest.spyOn(
        component.isFoldedChange,
        'emit'
      );

      const expandSpy = jest.spyOn(
        component.isExpandChange,
        'emit'
      );

      component.closeMobileMenu();

      expect(component.isFolded).toBe(false);
      expect(component.isExpand).toBe(false);

      expect(foldedSpy).toHaveBeenCalledWith(false);
      expect(expandSpy).toHaveBeenCalledWith(false);
    });

    it('should not close menu on desktop screen', () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 1200
      });

      component.isFolded = true;
      component.isExpand = true;

      const foldedSpy = jest.spyOn(
        component.isFoldedChange,
        'emit'
      );

      const expandSpy = jest.spyOn(
        component.isExpandChange,
        'emit'
      );

      component.closeMobileMenu();

      expect(component.isFolded).toBe(true);
      expect(component.isExpand).toBe(true);

      expect(foldedSpy).not.toHaveBeenCalled();
      expect(expandSpy).not.toHaveBeenCalled();
    });

    it('should work when width equals 992', () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 992
      });

      component.isFolded = true;
      component.isExpand = true;

      const foldedSpy = jest.spyOn(
        component.isFoldedChange,
        'emit'
      );

      const expandSpy = jest.spyOn(
        component.isExpandChange,
        'emit'
      );

      component.closeMobileMenu();

      expect(foldedSpy).not.toHaveBeenCalled();
      expect(expandSpy).not.toHaveBeenCalled();
    });
  });

  describe('getSideNavItemSpace', () => {
    it('should return 0px for level 1', () => {
      expect(component.getSideNavItemSpace(1))
        .toBe('0px');
    });

    it('should return 24px for level 2', () => {
      expect(component.getSideNavItemSpace(2))
        .toBe('24px');
    });

    it('should return 36px for level 3', () => {
      expect(component.getSideNavItemSpace(3))
        .toBe('36px');
    });

    it('should return 60px for level 5', () => {
      expect(component.getSideNavItemSpace(5))
        .toBe('60px');
    });
  });

  describe('inputs', () => {
    it('should accept menu data', () => {
      component.dataMenu = [
        {
          label: 'Dashboard',
          route: '/dashboard',
          icon: 'home'
        } as any
      ];

      expect(component.dataMenu.length).toBe(1);
      expect(component.dataMenu[0].label).toBe('Dashboard');
    });

    it('should accept menuClick callback', () => {
      const callback = jest.fn();

      component.menuClick = callback;

      component.menuClick();

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should initialize dark mode by default', () => {
      expect(component.isSideNavDark).toBe(true);
    });
  });
});