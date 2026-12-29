import { Component } from '@angular/core';

import { Header } from './components/header/header';
import { LifecycleDemo } from './components/lifecycle-demo/lifecycle-demo';
import { Footer } from './components/footer/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Header, LifecycleDemo, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}