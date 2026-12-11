import { IAuthPermissionAction } from '../../auth/interfaces/auth-permission.interface';

export interface SideNavInterface {
  link: string;
  label: string;
  tooltip: string;
  active: boolean;
  level: number;
  iconType: '' | 'nzIcon' | 'fontawesome';
  iconTheme: '' | 'fab' | 'fa' | 'fas' | 'fill' | 'outline' | 'twotone';
  icon: string;
  validate?: {
    module: string;
    resource: string;
    action: IAuthPermissionAction;
  };
  submenu: SideNavInterface[];
}
