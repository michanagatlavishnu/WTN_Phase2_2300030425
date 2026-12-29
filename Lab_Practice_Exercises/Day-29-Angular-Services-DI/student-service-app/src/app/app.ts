import { Component } from '@angular/core';

import { Header } from './components/header/header';
import { StudentForm } from './components/student-form/student-form';
import { StudentList } from './components/student-list/student-list';
import { Footer } from './components/footer/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    Header,
    StudentForm,
    StudentList,
    Footer
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}