import { Routes } from '@angular/router';

import { Home } from './components/home/home';
import { StudentList } from './components/student-list/student-list';
import { StudentForm } from './components/student-form/student-form';
import { StudentDetails } from './components/student-details/student-details';
import { NotFound } from './components/not-found/not-found';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },

  {
    path: 'home',
    component: Home
  },

  {
    path: 'students',
    component: StudentList
  },

  {
    path: 'students/:id',
    component: StudentDetails
  },

  {
    path: 'add-student',
    component: StudentForm
  },

  {
    path: 'edit-student/:id',
    component: StudentForm
  },

  {
    path: '**',
    component: NotFound
  }

];