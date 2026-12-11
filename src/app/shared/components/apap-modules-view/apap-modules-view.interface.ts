export interface IApapModulesViewInterface {
  link: string;
  label: string;
  tooltip: string;
  active: boolean;
  iconType: '' | 'nzIcon' | 'fontawesome';
  iconTheme: '' | 'fab' | 'fa' | 'fas' | 'fill' | 'outline' | 'twotone';
  icon: string;
}

export interface IApapFrontendViewInterface {
  link: string;
  label: string;
  icon: string;
}
