import { Component } from '@angular/core';

import { Header } from './components/header/header';
import { StudentList } from './components/student-list/student-list';
import { Footer } from './components/footer/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Header, StudentList, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}