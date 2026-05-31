import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canMatch: [authGuard],
    loadComponent: () => import('./layout/sidenav/sidenav.component').then((m) => m.SidenavComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'users',
        loadChildren: () => import('./pages/users/users.routes').then((m) => m.USER_ROUTES),
      },
      {
        path: 'roles',
        loadChildren: () => import('./pages/roles/roles.routes').then((m) => m.ROLE_ROUTES),
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
      },
      {
        path: 'seo',
        loadComponent: () => import('./pages/settings/seo-settings.component').then((m) => m.SeoSettingsComponent),
      },
      {
        path: 'logs',
        loadComponent: () => import('./pages/logs/logs.component').then((m) => m.LogsComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
