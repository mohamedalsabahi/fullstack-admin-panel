import { Routes } from '@angular/router';

export const ROLE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./role-list/role-list.component').then((m) => m.RoleListComponent),
  },
  {
    path: 'create',
    loadComponent: () => import('./role-form/role-form.component').then((m) => m.RoleFormComponent),
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./role-form/role-form.component').then((m) => m.RoleFormComponent),
  },
];
