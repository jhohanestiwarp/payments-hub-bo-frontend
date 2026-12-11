import { Routes } from '@angular/router';
import { ErrorComponent } from '../pages/error-page/error.component';
import { RouteGuard } from '../shared/auth/guards/route-guard.service';
import { MODULE_NAME } from '../shared/constants';
import { ResourceNames } from '../shared/enums';

export const FULL_LAYOUT_ROUTES: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  // { path: 'not-found', component: ErrorComponent },
  // { path: 'unauthorized', component: ErrorComponent },
  {
    path: 'home',
    loadChildren: () => import('../pages/home/home.module').then((m) => m.HomeModule),
  },
  {
    path: 'billers',
    loadChildren: () => import('../pages/billers/billers.module').then((m) => m.BillersModule),
    canActivate: [RouteGuard],
    data: { module: MODULE_NAME, resource: ResourceNames.BILLERS, action: 'READ' },
  },
  {
    path: 'categories',
    loadChildren: () => import('../pages/categories/categories.module').then((m) => m.CategoriesModule),
    canActivate: [RouteGuard],
    data: { module: MODULE_NAME, resource: ResourceNames.CATEGORIES, action: 'READ' },
  },
  {
    path: 'reports',
    loadChildren: () => import('../pages/reports/reports.module').then((m) => m.ReportsModule),
  },
  {
    path: 'payment_logs',
    loadChildren: () => import('../pages/payment-log/payment-log.module').then((m) => m.PaymentLogModule),
    canActivate: [RouteGuard],
    data: { module: MODULE_NAME, resource: ResourceNames.PAYMENT_LOGS, action: 'READ' },
  },
  {
    path: 'providers',
    loadChildren: () => import('../pages/providers/providers.module').then((m) => m.ProvidersModule),
    canActivate: [RouteGuard],
    data: { module: MODULE_NAME, resource: ResourceNames.PROVIDERS, action: 'READ' },
  },
  {
    path: 'tss_recaudo/authorizations',
    loadComponent: () => import('../pages/tss-recaudo/authorizations/tss-authorizations.component').then((m) => m.TssAuthorizationsComponent),
    canActivate: [RouteGuard],
    data: { module: MODULE_NAME, resource: ResourceNames.TSS_AUTHORIZATIONS, action: 'READ' },
  }
];