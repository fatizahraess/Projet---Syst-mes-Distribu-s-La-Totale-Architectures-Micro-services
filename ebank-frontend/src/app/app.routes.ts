import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/advisor/dashboard/dashboard.component';
import {
  roleGuard,
  homeGuard
} from './auth/role.guard';

import {
  CreditFormComponent
} from './pages/client/credit-form/credit-form.component';

import {
  MyCreditsComponent
} from './pages/client/my-credits/my-credits.component';

import {
  CreditRequestsComponent
} from './pages/advisor/credit-requests/credit-requests.component';

import {
  AccessDeniedComponent
} from './pages/access-denied/access-denied.component';

export const routes: Routes = [
{
  path: 'advisor/dashboard',
  component: DashboardComponent,
  canActivate: [roleGuard],
  data: { role: 'CONSEILLER' }
},
  {
    path: '',
    pathMatch: 'full',
    component: AccessDeniedComponent,
    canActivate: [homeGuard]
  },

  {
    path: 'client/new-credit',
    component: CreditFormComponent,
    canActivate: [roleGuard],
    data: { role: 'CLIENT' }
  },

  {
    path: 'client/credits',
    component: MyCreditsComponent,
    canActivate: [roleGuard],
    data: { role: 'CLIENT' }
  },

  {
    path: 'advisor/credits',
    component: CreditRequestsComponent,
    canActivate: [roleGuard],
    data: { role: 'CONSEILLER' }
  },

  {
    path: 'access-denied',
    component: AccessDeniedComponent
  },

  {
    path: '**',
    redirectTo: ''
  }

];
