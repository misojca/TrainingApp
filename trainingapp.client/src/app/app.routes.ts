import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'verify-email',
    loadComponent: () => import('./features/auth/verify-email/verify-email.component').then(m => m.VerifyEmailComponent)
  },
  {
    path: 'trainings',
    canActivate: [authGuard],
    loadComponent: () => import('./features/trainings/training-list/training-list.component').then(m => m.TrainingListComponent)
  },
  {
    path: 'training/new',
    canActivate: [authGuard],
    loadComponent: () => import('./features/training/training-form/training-form.component').then(m => m.TrainingFormComponent)
  },
  {
    path: 'training/:id/edit',
    canActivate: [authGuard],
    loadComponent: () => import('./features/training/training-form/training-form.component').then(m => m.TrainingFormComponent)
  },
  {
    path: 'progress',
    canActivate: [authGuard],
    loadComponent: () => import('./features/training/progress/progress.component').then(m => m.ProgressComponent)
  },
  {
    path: '**',
    redirectTo: '/home'
  }
];
