import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  NavigationEnd,
  Router
} from '@angular/router';
import { Subject, firstValueFrom } from 'rxjs';

import { ApapBreadcrumb } from './apap-breadcrumb.component';

describe('ApapBreadcrumb', () => {
  let component: ApapBreadcrumb;
  let fixture: ComponentFixture<ApapBreadcrumb>;

  let routerEvents$: Subject<any>;

  const routerMock = {
    events: undefined as any
  };

  const activatedRouteMock = {
    root: null as any
  };

  beforeEach(async () => {
    routerEvents$ = new Subject();

    routerMock.events = routerEvents$.asObservable();

    await TestBed.configureTestingModule({
      declarations: [ApapBreadcrumb],
      providers: [
        {
          provide: Router,
          useValue: routerMock
        },
        {
          provide: ActivatedRoute,
          useValue: activatedRouteMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ApapBreadcrumb);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize breadcrumbs$', () => {
      activatedRouteMock.root = {
        routeConfig: null,
        firstChild: null
      };

      component.ngOnInit();

      expect(component.breadcrumbs$).toBeDefined();
    });

    it('should generate dashboard breadcrumb when no routeConfig exists', async () => {
      activatedRouteMock.root = {
        routeConfig: null,
        firstChild: null
      };

      component.ngOnInit();

      const result = await firstValueFrom(
        component.breadcrumbs$!
      );

      expect(result).toEqual([
        {
          label: 'Dashboard',
          url: ''
        }
      ]);
    });

    it('should generate breadcrumb from route title', async () => {
      activatedRouteMock.root = {
        routeConfig: {
          path: 'users',
          data: {
            title: 'Usuarios'
          }
        },
        firstChild: null
      };

      component.ngOnInit();

      const result = await firstValueFrom(
        component.breadcrumbs$!
      );

      expect(result).toEqual([
        {
          label: 'Usuarios',
          url: '/users'
        }
      ]);
    });

    it('should generate nested breadcrumbs', async () => {
      activatedRouteMock.root = {
        routeConfig: {
          path: 'users',
          data: {
            title: 'Usuarios'
          }
        },
        firstChild: {
          routeConfig: {
            path: 'detail',
            data: {
              title: 'Detalle'
            }
          },
          firstChild: null
        }
      };

      component.ngOnInit();

      const result = await firstValueFrom(
        component.breadcrumbs$!
      );

      expect(result).toEqual([
        {
          label: 'Usuarios',
          url: '/users'
        },
        {
          label: 'Detalle',
          url: '/users/detail'
        }
      ]);
    });

    it('should not add breadcrumb when title is missing', async () => {
      activatedRouteMock.root = {
        routeConfig: {
          path: 'users'
        },
        firstChild: null
      };

      component.ngOnInit();

      const result = await firstValueFrom(
        component.breadcrumbs$!
      );

      expect(result).toEqual([]);
    });

    it('should emit when NavigationEnd event occurs', () => {
      activatedRouteMock.root = {
        routeConfig: {
          path: 'users',
          data: {
            title: 'Usuarios'
          }
        },
        firstChild: null
      };

      component.ngOnInit();

      const spy = jest.fn();

      component.breadcrumbs$?.subscribe(spy);

      routerEvents$.next(
        new NavigationEnd(
          1,
          '/users',
          '/users'
        )
      );

      expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should ignore non NavigationEnd events', () => {
      activatedRouteMock.root = {
        routeConfig: {
          path: 'users',
          data: {
            title: 'Usuarios'
          }
        },
        firstChild: null
      };

      component.ngOnInit();

      const spy = jest.fn();

      component.breadcrumbs$?.subscribe(spy);

      // Emisión inicial provocada por startWith()
      expect(spy).toHaveBeenCalledTimes(1);

      routerEvents$.next({
        type: 'CUSTOM_EVENT'
      });

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should ignore duplicated NavigationEnd events', () => {
      activatedRouteMock.root = {
        routeConfig: {
          path: 'users',
          data: {
            title: 'Usuarios'
          }
        },
        firstChild: null
      };

      component.ngOnInit();

      const spy = jest.fn();

      component.breadcrumbs$?.subscribe(spy);

      const event = new NavigationEnd(
        1,
        '/users',
        '/users'
      );

      routerEvents$.next(event);
      routerEvents$.next(event);

      expect(spy).toHaveBeenCalledTimes(2);
      // 1 startWith
      // 1 NavigationEnd
      // segundo NavigationEnd es filtrado por distinctUntilChanged
    });
  });

  describe('buildBreadCrumb', () => {
    it('should build breadcrumbs recursively', () => {
      const route = {
        routeConfig: {
          path: 'users',
          data: {
            title: 'Usuarios'
          }
        },
        firstChild: {
          routeConfig: {
            path: '123',
            data: {
              title: 'Detalle'
            }
          },
          firstChild: null
        }
      };

      const result = (component as any).buildBreadCrumb(route);

      expect(result).toEqual([
        {
          label: 'Usuarios',
          url: '/users'
        },
        {
          label: 'Detalle',
          url: '/users/123'
        }
      ]);
    });

    it('should return dashboard breadcrumb when routeConfig is null', () => {
      const route = {
        routeConfig: null,
        firstChild: null
      };

      const result = (component as any).buildBreadCrumb(route);

      expect(result).toEqual([
        {
          label: 'Dashboard',
          url: ''
        }
      ]);
    });
  });
});