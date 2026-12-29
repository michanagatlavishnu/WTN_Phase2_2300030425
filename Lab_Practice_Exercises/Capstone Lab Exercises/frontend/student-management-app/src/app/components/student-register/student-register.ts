import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth';
import { ThemeService } from '../../services/theme';

@Component({
  selector: 'app-student-register',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './student-register.html',
  styleUrl: './student-register.css'
})
export class StudentRegister {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  themeService = inject(ThemeService);

  hidePassword = signal(true);
  hideConfirm = signal(true);
  loading = signal(false);
  errorMessage = signal('');
  submittedMessage = signal('');
  submittedUsername = signal('');
  passwordValue = signal('');

  readonly departments = ['CSE', 'ECE', 'EEE', 'IT', 'AIML', 'Mechanical', 'Civil', 'Other'];

  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    department: ['', Validators.required],
    username: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(40),
        Validators.pattern(/^[a-zA-Z0-9._-]+$/)
      ]
    ],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
    confirmPassword: ['', Validators.required]
  });

  passwordStrength = computed(() => {
    const pwd = this.passwordValue();
    if (!pwd) return { score: 0, label: '', tone: '' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^a-zA-Z0-9]/.test(pwd) || pwd.length >= 12) score++;

    if (score <= 1) return { score: 25, label: 'Weak', tone: 'weak' };
    if (score === 2) return { score: 50, label: 'Fair', tone: 'fair' };
    if (score === 3) return { score: 75, label: 'Good', tone: 'good' };
    return { score: 100, label: 'Strong', tone: 'strong' };
  });

  onPasswordInput(value: string): void {
    this.passwordValue.set(value);
  }

  submit(): void {
    this.errorMessage.set('');
    if (this.loading()) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const fullName = raw.fullName.trim();
    const email = raw.email.trim().toLowerCase();
    const username = raw.username.trim().toLowerCase();

    if (fullName.length < 3) {
      this.errorMessage.set('Full name must contain at least 3 characters.');
      return;
    }
    if (raw.password !== raw.confirmPassword) {
      this.errorMessage.set('Password and confirm password do not match.');
      return;
    }
    if (!/[a-zA-Z]/.test(raw.password) || !/\d/.test(raw.password)) {
      this.errorMessage.set('Password must include both letters and numbers.');
      return;
    }

    this.loading.set(true);

    this.authService.registerStudentSelf({
      fullName,
      email,
      department: raw.department,
      username,
      password: raw.password,
      confirmPassword: raw.confirmPassword
    }).subscribe({
      next: res => {
        this.loading.set(false);
        this.submittedUsername.set(res.username);
        this.submittedMessage.set(res.message);
        this.form.reset();
        this.passwordValue.set('');
      },
      error: err => {
        this.loading.set(false);
        const serverMsg = err?.error?.message;
        if (typeof serverMsg === 'string' && serverMsg.trim()) {
          this.errorMessage.set(serverMsg);
        } else if (err.status === 429) {
          this.errorMessage.set('Too many registration attempts. Please wait a few minutes and try again.');
        } else if (err.status === 409) {
          this.errorMessage.set('This username or email address is already registered.');
        } else {
          this.errorMessage.set('We could not submit your registration right now. Please try again shortly.');
        }
      }
    });
  }
}
