import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BaseLayoutComponent } from './layouts/base-layout/base-layout.component';
import { FullLayoutComponent } from './layouts/full-layout/full-layout.component';
import { FULL_LAYOUT_ROUTES } from './routes/full-layout.routes';
import { ErrorComponent } from './pages/error-page/error.component';
import { BASE_LAYOUT_ROUTES } from './routes/base-layout.routes';

const appRoutes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  {
    path: '',
    children: BASE_LAYOUT_ROUTES,
  },
  { path: '', component: FullLayoutComponent, children: FULL_LAYOUT_ROUTES },
  { path: '**', redirectTo: '/not-found' },
];

@NgModule({
  imports: [
    RouterModule.forRoot(appRoutes, {
      anchorScrolling: 'enabled',
      scrollPositionRestoration: 'enabled',
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
