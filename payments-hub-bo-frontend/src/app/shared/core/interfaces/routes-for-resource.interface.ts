import { SideNavInterface } from '../../components/apap-side-nav/apap-side-nav.interface';
import { ResourceNames } from '../../enums';

export interface RoutesForResource {
  resource: ResourceNames;
  routes: SideNavInterface[];
}
