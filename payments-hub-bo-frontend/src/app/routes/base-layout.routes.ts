import { Routes } from '@angular/router';
import { ErrorComponent } from '../pages/error-page/error.component';

export const BASE_LAYOUT_ROUTES: Routes = [
  {
    path: 'not-found',
    component: ErrorComponent,
  },
  { path: 'unauthorized', component: ErrorComponent },
];
