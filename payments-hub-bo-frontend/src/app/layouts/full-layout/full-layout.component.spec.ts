import { FullLayoutComponent } from './full-layout.component';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { TweetNaclHelper } from '../../shared/helper/encryptor-helper';
import { of, Subject } from 'rxjs';

describe('FullLayoutComponent', () => {
  let component: FullLayoutComponent;
  let routerMock: any;
  let activatedRouteMock: any;
  let authUserServiceMock: any;
  let tweetNaclHelperMock: any;

  beforeEach(() => {
    routerMock = {
      events: new Subject(),
      navigate: jest.fn(),
    };
    activatedRouteMock = {
      firstChild: null,
      snapshot: { data: {} },
    };
    authUserServiceMock = {
      getUserInfo: jest.fn(),
      loadPermissions: jest.fn(),
      permission: {
        validate: jest.fn(),
      },
      logout: jest.fn(),
    };
    tweetNaclHelperMock = {
      encrypt: jest.fn().mockReturnValue('encryptedUser'),
    };

    component = new FullLayoutComponent(
      routerMock as Router,
      activatedRouteMock as ActivatedRoute,
      authUserServiceMock as AuthUserService,
      tweetNaclHelperMock as TweetNaclHelper
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call onNavChanges and set isBreadcrumbShowing on NavigationEnd', () => {
    activatedRouteMock.firstChild = {
      snapshot: { data: { headerDisplay: 'header' } },
      firstChild: null,
    };
    component.onNavChanges();
    routerMock.events.next(new NavigationEnd(1, '', ''));
    expect(component.isBreadcrumbShowing).toBe(false);
  });

  it('should call ngOnInit and trigger onNavChanges, onGetUser, and onGetPermissions', async () => {
    jest.spyOn(component, 'onNavChanges');
    jest.spyOn(component, 'onGetUser').mockImplementation();
    jest.spyOn(component, 'onGetPermissions').mockImplementation();

    await component.ngOnInit();

    expect(component.onNavChanges).toHaveBeenCalled();
    expect(component.onGetUser).toHaveBeenCalled();
    expect(component.onGetPermissions).toHaveBeenCalled();
  });

  it('should call onGetUser and set user', () => {
    const userInfo = {
      fullName: 'Test User',
      jobTitle: 'Admin',
      username: 'testuser',
    };
    authUserServiceMock.getUserInfo.mockReturnValue(of(userInfo));
    jest.spyOn(window.sessionStorage, 'setItem');
    component.onGetUser();
    expect(authUserServiceMock.getUserInfo).toHaveBeenCalled();
    setTimeout(() => {
      expect(component.user).toEqual({
        fullName: 'Test User',
        imageSrc: expect.anything(),
        role: 'Admin',
        username: 'testuser',
      });
      expect(tweetNaclHelperMock.encrypt).toHaveBeenCalledWith(userInfo);
      expect(window.sessionStorage.setItem).toHaveBeenCalledWith('_user', 'encryptedUser');
    }, 0);
  });

  it('should call logout', () => {
    component.logout();
    expect(authUserServiceMock.logout).toHaveBeenCalled();
  });

  it('should navigate on menu click', () => {
    const event = { link: '/test' };
    component.onMenuClick(event as any);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/test']);
  });

  it('should filter menuItems based on permissions', async () => {
    authUserServiceMock.loadPermissions.mockResolvedValue(undefined);
    authUserServiceMock.permission.validate.mockReturnValue(true);
    // ROUTES is imported from config, so we need to mock it if necessary
    await component.onGetPermissions();
    expect(Array.isArray(component.menuItems)).toBe(true);
  });

  it('should handle permission denied for menuItems', async () => {
    authUserServiceMock.loadPermissions.mockResolvedValue(undefined);
    authUserServiceMock.permission.validate.mockReturnValue(false);
    await component.onGetPermissions();
    expect(component.menuItems.length).toBe(0);
  });

  it('should handle error in loadPermissions', async () => {
    const error = new Error('Permission error');
    authUserServiceMock.loadPermissions.mockRejectedValue(error);
    const spy = jest.spyOn(console, 'error').mockImplementation(() => { });
    await component.onGetPermissions();
    expect(spy).toHaveBeenCalledWith('Los permisos del men\u00FA no pudieron ser cargados', error);
    spy.mockRestore();
  });
});
