import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { MODULE_NAME } from '../../shared/constants';
import { TweetNaclHelper } from '../../shared/helper/encryptor-helper';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { APAP_HEADER_CONFIG } from '../../shared/configs/apap-header.config';
import { MODULES_ROUTES } from '../../shared/configs/apap-modules-view-routes.config';
import { ROUTES, SideNavInterface } from '../../shared/configs/apap-side-nav-routes.config';
import { IApapModulesViewInterface } from '../../shared/components/apap-modules-view/apap-modules-view.interface';
import { IHeaderImages, IHeaderUser } from '../../shared/components/apap-header/apap-header.component';

const { userFallback, ...images } = APAP_HEADER_CONFIG;

@Component({
  selector: 'app-full-layout',
  templateUrl: './full-layout.component.html',
  standalone: false,
})
export class FullLayoutComponent implements OnInit {
  menuItems: SideNavInterface[] = [];
  readonly modulesItems: IApapModulesViewInterface[] = MODULES_ROUTES;

  readonly images: IHeaderImages = images;
  readonly date: string = new Date().getFullYear().toString();

  user: IHeaderUser | undefined;
  isBreadcrumbShowing: boolean = false;

  quickViewVisible: boolean = false;
  isFolded: boolean = false;
  isSideNavDark: boolean = true;
  isExpand: boolean = true;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private authUserService: AuthUserService,
    private readonly tweetNaclHelper: TweetNaclHelper
  ) { }

  onNavChanges() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => {
          let child = this.activatedRoute.firstChild;
          return getRouteNodeHeaderDisplay(child);
        })
      )
      .subscribe((data: string | null) => (this.isBreadcrumbShowing = !data));
  }

  async ngOnInit() {
    this.onNavChanges();
    this.onGetUser();
    this.onGetPermissions();
  }

  onGetUser() {
    this.authUserService.getUserInfo().subscribe((_user) => {
      this.user = {
        fullName: _user.fullName as string,
        imageSrc: userFallback,
        role: _user.jobTitle as string,
        username: _user.username as string,
      };
      const encryptedUser = this.tweetNaclHelper.encrypt(_user);
      window.sessionStorage.setItem('_user', encryptedUser);
    });
  }

  async onGetPermissions() {
    await this.authUserService.loadPermissions().catch((error) => {
      console.error('Los permisos del men\u00FA no pudieron ser cargados', error);
    });
    const resourceNameFromLink = (link: string): string => {
      const parts = link.split('/');
      return parts[parts.length - 1].toUpperCase();
    };
    const checkItemPermission = (item: SideNavInterface): boolean => {
      return this.authUserService.permission.validate({
        module: MODULE_NAME,
        // resource: resourceNameFromLink(item.link || ''),
        resource: item.validate?.resource || '',
        action: 'READ',
      });
    };
    this.menuItems = ROUTES.map((item) => {
      const menuItem = { ...item } as SideNavInterface;
      if (!menuItem.submenu.length) {
        /* Verificando elemento sin submenu al que tenga permiso */
        const hasPermission = menuItem.validate ? checkItemPermission(menuItem) : true;
        return hasPermission ? menuItem : null;
      } else {
        /* Verificando elemento con submenu al que tenga permiso en al menos un subitem */
        menuItem.submenu = menuItem.submenu.filter((subItem) => {
          return checkItemPermission(subItem);
        });
        return menuItem.submenu.length ? menuItem : null;
      }
    }).filter((item) => {
      // Excluyendo elementos a los que no tiene permiso
      return item == null ? false : true;
    }) as SideNavInterface[];
  }

  onMenuClick(event: SideNavInterface) {
    if (event.link) this.router.navigate([event.link]);
  }

  logout() {
    this.authUserService.logout();
  }
}

function getRouteNodeHeaderDisplay(child: ActivatedRoute | null): string | null {
  if (child && child.firstChild) return getRouteNodeHeaderDisplay(child.firstChild);

  if (child && child.snapshot.data && child.snapshot.data['headerDisplay']) return child.snapshot.data['headerDisplay'];

  return null;
}
