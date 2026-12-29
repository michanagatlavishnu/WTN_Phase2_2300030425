import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthService } from './services/auth';
import { ThemeService } from './services/theme';
import { Navbar } from './components/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private auth = inject(AuthService);
  private theme = inject(ThemeService);
  private router = inject(Router);

  private currentUrl = signal(this.router.url);

  showShell = computed(() => {
    const cleanUrl = this.currentUrl().split('?')[0].split('#')[0];
    return this.auth.isAuthenticated()
      && cleanUrl !== '/login'
      && cleanUrl !== '/register'
      && cleanUrl !== '/';
  });

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe(event => {
        this.currentUrl.set(event.urlAfterRedirects);
      });
  }
}
