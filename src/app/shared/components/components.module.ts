import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { CoreModule } from '../core/core.module';

import { AuditFieldsComponent } from './audit-fields/audit-fields.component';
import { ApapHeader } from './apap-header/apap-header.component';
import { ApapFooter } from './apap-footer/apap-footer.component';
import { ApapModulesView } from './apap-modules-view/apap-modules-view.component';
import { ApapSideNav } from './apap-side-nav/apap-side-nav.component';
import { ApapBreadcrumb } from './apap-breadcrumb/apap-breadcrumb.component';

const  layoutComponents = [ApapHeader, ApapFooter, ApapModulesView, ApapSideNav, ApapBreadcrumb];
@NgModule({
  declarations: [
    AuditFieldsComponent,
    ...layoutComponents
  ],
  imports: [
    RouterModule,
    CommonModule,
    CoreModule,
    ReactiveFormsModule,
  ],
  exports: [
    AuditFieldsComponent,
    ...layoutComponents
  ],
})
export class ComponentsModule { }
