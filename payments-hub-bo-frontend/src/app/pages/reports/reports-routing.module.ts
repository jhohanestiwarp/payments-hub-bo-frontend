import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RouteGuard } from '../../shared/auth/guards/route-guard.service';
import { MODULE_NAME } from '../../shared/constants';
import { ResourceNames } from '../../shared/enums';
import { ConciliationComponent } from './conciliation/conciliation.component';

const routes: Routes = [
  {
    path: 'report_conciliations',
    component: ConciliationComponent,
    canActivate: [RouteGuard],
    data: { module: MODULE_NAME, resource: ResourceNames.REPORT_CONCILIATIONS, action: 'READ' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportsRoutingModule {}
