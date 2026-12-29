import { Routes } from '@angular/router';

import { authGuard } from './guards/auth-guard';
import { roleGuard } from './guards/role-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./components/student-register/student-register').then(m => m.StudentRegister)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard]
  },
  {
    path: 'admission-requests',
    loadComponent: () =>
      import('./components/admission-requests/admission-requests').then(m => m.AdmissionRequests),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: 'faculty-management',
    loadComponent: () =>
      import('./components/faculty-management/faculty-management').then(m => m.FacultyManagement),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: 'faculty-profile',
    loadComponent: () =>
      import('./components/faculty-profile/faculty-profile').then(m => m.FacultyProfilePage),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['FACULTY'] }
  },
  {
    path: 'student-registration',
    loadComponent: () =>
      import('./components/student-registration/student-registration').then(m => m.StudentRegistration),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: 'students',
    loadComponent: () =>
      import('./components/student-management/student-management').then(m => m.StudentManagement),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'FACULTY'] }
  },
  {
    path: 'courses',
    loadComponent: () =>
      import('./components/course-management/course-management').then(m => m.CourseManagement),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'FACULTY', 'STUDENT'] }
  },
  {
    path: 'marks',
    loadComponent: () =>
      import('./components/marks-management/marks-management').then(m => m.MarksManagement),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'FACULTY'] }
  },
  {
    path: 'student-profile',
    loadComponent: () =>
      import('./components/student-profile/student-profile').then(m => m.StudentProfile),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['STUDENT'] }
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
