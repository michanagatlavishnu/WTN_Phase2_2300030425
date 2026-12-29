import { Routes } from '@angular/router';

import { TemplateForm } from './components/template-form/template-form';
import { ReactiveForm } from './components/reactive-form/reactive-form';
import { StudentList } from './components/student-list/student-list';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'template-form',
    pathMatch: 'full'
  },

  {
    path: 'template-form',
    component: TemplateForm
  },

  {
    path: 'reactive-form',
    component: ReactiveForm
  },

  {
    path: 'students',
    component: StudentList
  },

  {
    path: '**',
    redirectTo: 'template-form'
  }

];