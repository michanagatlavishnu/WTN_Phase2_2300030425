import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth';
import { ToastService } from '../../services/toast';
import { FacultyProfile } from '../../models/auth';

@Component({
  selector: 'app-faculty-profile',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './faculty-profile.html',
  styleUrl: './faculty-profile.css'
})
export class FacultyProfilePage implements OnInit {
  auth = inject(AuthService);
  private toast = inject(ToastService);

  profile = signal<FacultyProfile | null>(null);
  loading = signal(false);
  saving = signal(false);
  changingPassword = signal(false);
  errorMessage = signal('');
  editing = signal(false);

  editFullName = '';
  editMobile = '';

  currentPassword = '';
  newPassword = '';
  confirmNewPassword = '';
  hideCurrent = signal(true);
  hideNew = signal(true);
  hideConfirm = signal(true);
  passwordError = signal('');

  initials = computed(() => {
    const p = this.profile();
    const name = (p?.fullName || p?.username || 'F').trim();
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.auth.getMyFacultyProfile().subscribe({
      next: p => {
        this.profile.set(p);
        this.editFullName = p.fullName || '';
        this.editMobile = p.mobileNumber || '';
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load your faculty profile right now.');
        this.loading.set(false);
      }
    });
  }

  startEdit(): void {
    const p = this.profile();
    if (!p) return;
    this.editFullName = p.fullName || '';
    this.editMobile = p.mobileNumber || '';
    this.editing.set(true);
  }

  saveProfile(): void {
    const name = this.editFullName.trim();
    if (name.length < 3) {
      this.toast.error('Full name must contain at least 3 characters.');
      return;
    }
    const mobile = this.editMobile.trim();
    if (mobile && !/^[0-9+()\-\s]{7,20}$/.test(mobile)) {
      this.toast.error('Enter a valid mobile number.');
      return;
    }

    this.saving.set(true);
    this.auth.updateMyFacultyProfile({
      fullName: name,
      mobileNumber: mobile || null
    }).subscribe({
      next: updated => {
        this.profile.set(updated);
        this.editing.set(false);
        this.saving.set(false);
        this.toast.success('Profile updated successfully.');
      },
      error: err => {
        this.saving.set(false);
        this.toast.error(err?.error?.message || 'Unable to update your profile.');
      }
    });
  }

  changePassword(): void {
    this.passwordError.set('');
    if (this.changingPassword()) return;

    if (!this.currentPassword || !this.newPassword || !this.confirmNewPassword) {
      this.passwordError.set('Please complete all password fields.');
      return;
    }
    if (this.newPassword !== this.confirmNewPassword) {
      this.passwordError.set('New password and confirmation do not match.');
      return;
    }
    if (this.newPassword.length < 8 || !/[a-zA-Z]/.test(this.newPassword) || !/\d/.test(this.newPassword)) {
      this.passwordError.set('New password must be at least 8 characters and include letters and numbers.');
      return;
    }

    this.changingPassword.set(true);
    this.auth.changePassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
      confirmNewPassword: this.confirmNewPassword
    }).subscribe({
      next: res => {
        this.changingPassword.set(false);
        this.toast.success(res.message || 'Password updated. Please sign in again.');
        this.auth.logout();
      },
      error: err => {
        this.changingPassword.set(false);
        this.passwordError.set(err?.error?.message || 'Unable to change password right now.');
      }
    });
  }
}
