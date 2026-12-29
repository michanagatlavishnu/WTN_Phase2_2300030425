import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Student } from '../../models/student';
import { ProvisionStudentAccountRequest } from '../../models/auth';

@Component({
  selector: 'app-provision-account-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:8px;margin:0;padding:20px 24px 6px;font-size:18px;">
      <mat-icon style="color:var(--primary)">person_add</mat-icon>
      Create Login Account
    </h2>
    <form #accForm="ngForm" (ngSubmit)="submit()">
      <mat-dialog-content>
        <p style="margin:0 0 14px;color:var(--text-secondary);font-size:13px;">
          Create a linked Student Portal login for <strong>{{ data.studentName }}</strong> (#{{ data.studentId }}).
        </p>

        @if (error()) {
          <div class="alert alert-error" style="font-size:12.5px;padding:9px 12px;">
            <mat-icon>error_outline</mat-icon>
            <span>{{ error() }}</span>
          </div>
        }

        <div class="dialog-form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Username</mat-label>
            <input
              matInput
              name="username"
              [(ngModel)]="username"
              required
              minlength="3"
              maxlength="40"
              pattern="^[a-zA-Z0-9._-]+$"
              placeholder="e.g., ananya.sharma"
            />
            <mat-hint>Letters, numbers, dots, underscores or hyphens</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Initial Password</mat-label>
            <input
              matInput
              name="password"
              [type]="hidePwd() ? 'password' : 'text'"
              [(ngModel)]="password"
              required
              minlength="8"
            />
            <button mat-icon-button matSuffix type="button" (click)="hidePwd.set(!hidePwd())">
              <mat-icon>{{ hidePwd() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            <mat-hint>Minimum 8 characters with letters and numbers</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Confirm Password</mat-label>
            <input
              matInput
              name="confirmPassword"
              [type]="hidePwd() ? 'password' : 'text'"
              [(ngModel)]="confirmPassword"
              required
            />
          </mat-form-field>
        </div>
      </mat-dialog-content>
      <div class="dialog-actions">
        <button mat-stroked-button type="button" class="sms-btn-outline" (click)="dialogRef.close(null)">Cancel</button>
        <button mat-flat-button type="submit" class="sms-btn-primary" [disabled]="accForm.invalid">
          Create Account
        </button>
      </div>
    </form>
  `
})
export class ProvisionAccountDialog {
  dialogRef = inject(MatDialogRef<ProvisionAccountDialog>);
  data = inject<Student>(MAT_DIALOG_DATA);

  username = '';
  password = '';
  confirmPassword = '';
  hidePwd = signal(true);
  error = signal('');

  submit(): void {
    this.error.set('');
    if (this.data.studentId == null) return;

    if (this.password !== this.confirmPassword) {
      this.error.set('Passwords do not match.');
      return;
    }
    const hasLetter = /[a-zA-Z]/.test(this.password);
    const hasDigit = /\d/.test(this.password);
    if (this.password.length < 8 || !hasLetter || !hasDigit) {
      this.error.set('Password must be at least 8 characters and include letters and numbers.');
      return;
    }

    const payload: ProvisionStudentAccountRequest = {
      studentId: this.data.studentId,
      username: this.username.trim().toLowerCase(),
      password: this.password,
      confirmPassword: this.confirmPassword
    };
    this.dialogRef.close(payload);
  }
}
