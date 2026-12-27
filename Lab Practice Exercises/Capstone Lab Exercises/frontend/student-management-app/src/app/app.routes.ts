import { Routes } from '@angular/router';

import { Login } from './components/login/login';
import { Dashboard } from './components/dashboard/dashboard';
import { StudentRegistration } from './components/student-registration/student-registration';
import { StudentManagement } from './components/student-management/student-management';
import { CourseManagement } from './components/course-management/course-management';
import { MarksManagement } from './components/marks-management/marks-management';
import { StudentProfile } from './components/student-profile/student-profile';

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
    component: Login
  },

  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard]
  },

  {
    path: 'student-registration',
    component: StudentRegistration,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },

  {
    path: 'students',
    component: StudentManagement,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'FACULTY'] }
  },

  {
    path: 'courses',
    component: CourseManagement,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'FACULTY', 'STUDENT'] }
  },

  {
    path: 'marks',
    component: MarksManagement,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'FACULTY'] }
  },

  {
    path: 'student-profile',
    component: StudentProfile,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['STUDENT'] }
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];