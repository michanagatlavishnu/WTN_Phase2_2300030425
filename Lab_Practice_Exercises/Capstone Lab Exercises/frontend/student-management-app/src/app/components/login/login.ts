import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth';
import { ThemeService } from '../../services/theme';

type PortalRole = 'admin' | 'faculty' | 'student';

interface RoleOption {
  key: PortalRole;
  label: string;
  description: string;
  note: string;
  icon: string;
}

const DEFAULT_USERNAMES: readonly string[] = ['admin', 'faculty', 'student'];

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);
  themeService = inject(ThemeService);

  passwordInput = viewChild<ElementRef<HTMLInputElement>>('passwordInput');
  passwordModel = viewChild<NgModel>('passwordModel');

  selectedRole = signal<PortalRole | null>(null);
  username = signal('');
  password = '';

  hidePassword = signal(true);
  loading = signal(false);
  errorMessage = signal('');

  readonly roles: RoleOption[] = [
    {
      key: 'admin',
      label: 'Admin',
      description: 'Admissions & records',
      note: 'Manage student records, courses, and admission approvals.',
      icon: 'admin_panel_settings'
    },
    {
      key: 'faculty',
      label: 'Faculty',
      description: 'Courses & marks',
      note: 'View student lists, browse courses, and record marks.',
      icon: 'co_present'
    },
    {
      key: 'student',
      label: 'Student',
      description: 'Grades & profile',
      note: 'View your profile, published marks, and course progress.',
      icon: 'school'
    }
  ];

  activeRoleNote = computed(() => {
    const key = this.selectedRole();
    return this.roles.find(r => r.key === key)?.note ?? '';
  });

  selectRole(role: PortalRole): void {
    const prevRole = this.selectedRole();
    this.selectedRole.set(role);
    this.errorMessage.set('');

    const currentUser = this.username().trim().toLowerCase();
    const isEmptyOrDefault = !currentUser || DEFAULT_USERNAMES.includes(currentUser);

    // Preserve an individually registered student's custom username
    if (role === 'student' && !isEmptyOrDefault) {
      return;
    }

    if (isEmptyOrDefault) {
      this.username.set(role);
    }

    if (prevRole !== role && isEmptyOrDefault) {
      this.password = '';
      const ctrl = this.passwordModel()?.control;
      ctrl?.markAsPristine();
      ctrl?.markAsUntouched();
    }

    setTimeout(() => this.passwordInput()?.nativeElement.focus());
  }

  isSelectedRole(role: PortalRole): boolean {
    return this.selectedRole() === role;
  }

  login(): void {
    if (this.loading()) return;

    const user = this.username().trim();
    if (!user || !this.password) {
      this.errorMessage.set('Please enter both your username and password.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.login({
      username: user,
      password: this.password
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.password = '';
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.loading.set(false);
        const serverMsg = error?.error?.message;
        if (error.status === 403 && typeof serverMsg === 'string' && serverMsg.trim()) {
          this.errorMessage.set(serverMsg);
        } else if (error.status === 401) {
          this.errorMessage.set('Invalid username or password. Please try again.');
        } else {
          this.errorMessage.set('We could not reach the portal right now. Please try again shortly.');
        }
      }
    });
  }
}
