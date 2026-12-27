import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private authService = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';

  hidePassword = signal(true);
  loading = signal(false);
  errorMessage = signal('');

  login(): void {

    if (this.loading()) {
      return;
    }

    if (!this.username.trim() || !this.password) {
      this.errorMessage.set(
        'Please enter username and password.'
      );
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.login({
      username: this.username.trim(),
      password: this.password
    }).subscribe({

      next: () => {
        this.loading.set(false);
        this.password = '';
        this.router.navigate(['/dashboard']);
      },

      error: (error) => {
        this.loading.set(false);

        if (error.status === 401) {
          this.errorMessage.set(
            'Invalid username or password.'
          );
        } else {
          this.errorMessage.set(
            'Unable to connect to server. Please try again.'
          );
        }
      }
    });
  }
}