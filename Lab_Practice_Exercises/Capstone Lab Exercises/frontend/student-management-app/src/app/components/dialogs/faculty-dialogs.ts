import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CreateFacultyRequest, FacultyProfile, UpdateFacultyRequest } from '../../models/auth';

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'IT', 'AIML', 'Mechanical', 'Civil', 'Other'];
const DESIGNATIONS = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Head of Department'];

@Component({
  selector: 'app-faculty-form-dialog',
  standalone: true,
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:8px;margin:0;padding:20px 24px 6px;font-size:18px;">
      <mat-icon style="color:var(--primary)">{{ isEdit ? 'edit' : 'person_add' }}</mat-icon>
      {{ isEdit ? 'Edit Faculty Member' : 'Add Faculty Member' }}
    </h2>
    <form #fForm="ngForm" (ngSubmit)="submit()">
      <mat-dialog-content style="max-height:70vh;">
        @if (!isEdit) {
          <p style="margin:0 0 12px;font-size:13px;color:var(--text-muted);">
            A Faculty ID is generated automatically. The faculty member will be prompted to change their temporary password on first sign-in.
          </p>
        }
        @if (error()) {
          <div class="alert alert-error" style="font-size:12.5px;padding:9px 12px;">
            <mat-icon>error_outline</mat-icon><span>{{ error() }}</span>
          </div>
        }
        <div class="dialog-form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Full Name</mat-label>
            <input matInput name="fullName" [(ngModel)]="fullName" required minlength="3" maxlength="100" />
          </mat-form-field>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
            <mat-form-field appearance="outline">
              <mat-label>Email Address</mat-label>
              <input matInput type="email" name="email" [(ngModel)]="email" required email maxlength="150" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Mobile Number (optional)</mat-label>
              <input matInput name="mobileNumber" [(ngModel)]="mobileNumber" maxlength="20" />
            </mat-form-field>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
            <mat-form-field appearance="outline">
              <mat-label>Department</mat-label>
              <mat-select name="department" [(ngModel)]="department" required>
                @for (d of departments; track d) { <mat-option [value]="d">{{ d }}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Designation</mat-label>
              <mat-select name="designation" [(ngModel)]="designation" required>
                @for (des of designations; track des) { <mat-option [value]="des">{{ des }}</mat-option> }
              </mat-select>
            </mat-form-field>
          </div>

          @if (!isEdit) {
            <mat-form-field appearance="outline">
              <mat-label>Username</mat-label>
              <input matInput name="username" [(ngModel)]="username" required minlength="3" maxlength="40" pattern="^[a-zA-Z0-9._-]+$" />
              <mat-hint>Letters, numbers, dots, underscores or hyphens</mat-hint>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Temporary Password</mat-label>
              <input matInput name="temporaryPassword" [type]="hidePwd() ? 'password' : 'text'" [(ngModel)]="temporaryPassword" required minlength="8" />
              <button mat-icon-button matSuffix type="button" (click)="hidePwd.set(!hidePwd())">
                <mat-icon>{{ hidePwd() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-hint>At least 8 characters with letters and numbers</mat-hint>
            </mat-form-field>
          }
        </div>
      </mat-dialog-content>
      <div class="dialog-actions">
        <button mat-stroked-button type="button" class="sms-btn-outline" (click)="dialogRef.close(null)">Cancel</button>
        <button mat-flat-button type="submit" class="sms-btn-primary" [disabled]="fForm.invalid">
          {{ isEdit ? 'Save Changes' : 'Create Faculty' }}
        </button>
      </div>
    </form>
  `
})
export class FacultyFormDialog {
  dialogRef = inject(MatDialogRef<FacultyFormDialog>);
  private existing = inject<FacultyProfile | null>(MAT_DIALOG_DATA);

  readonly isEdit = Boolean(this.existing);
  readonly departments = DEPARTMENTS;
  readonly designations = DESIGNATIONS;

  fullName = this.existing?.fullName ?? '';
  email = this.existing?.email ?? '';
  mobileNumber = this.existing?.mobileNumber ?? '';
  department = this.existing?.department ?? '';
  designation = this.existing?.designation ?? '';
  username = '';
  temporaryPassword = '';
  hidePwd = signal(true);
  error = signal('');

  submit(): void {
    this.error.set('');
    if (this.fullName.trim().length < 3) {
      this.error.set('Full name must contain at least 3 characters.');
      return;
    }
    const phone = this.mobileNumber.trim();
    if (phone && !/^[0-9+()\-\s]{7,20}$/.test(phone)) {
      this.error.set('Enter a valid mobile number.');
      return;
    }

    if (this.isEdit) {
      const payload: UpdateFacultyRequest = {
        fullName: this.fullName.trim(),
        email: this.email.trim().toLowerCase(),
        mobileNumber: phone || null,
        department: this.department,
        designation: this.designation
      };
      this.dialogRef.close(payload);
    } else {
      if (this.temporaryPassword.length < 8 || !/[a-zA-Z]/.test(this.temporaryPassword) || !/\d/.test(this.temporaryPassword)) {
        this.error.set('Temporary password must be at least 8 characters and include letters and numbers.');
        return;
      }
      const payload: CreateFacultyRequest = {
        fullName: this.fullName.trim(),
        email: this.email.trim().toLowerCase(),
        mobileNumber: phone || null,
        department: this.department,
        designation: this.designation,
        username: this.username.trim().toLowerCase(),
        temporaryPassword: this.temporaryPassword
      };
      this.dialogRef.close(payload);
    }
  }
}

@Component({
  selector: 'app-faculty-details-dialog',
  standalone: true,
  imports: [DatePipe, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:8px;margin:0;padding:20px 24px 8px;font-size:18px;">
      <mat-icon style="color:var(--primary)">co_present</mat-icon>
      {{ data.fullName || data.username }}
    </h2>
    <mat-dialog-content style="padding:8px 24px 12px;">
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <span class="id-chip">{{ data.facultyId || 'Default Account' }}</span>
        <span class="status-pill" [class]="data.status === 'ACTIVE' ? 'pill-pass' : 'pill-fail'">{{ data.status }}</span>
        @if (data.mustChangePassword) {
          <span class="status-pill pill-warning">Password Reset Pending</span>
        }
      </div>
      <dl style="margin:0;display:flex;flex-direction:column;font-size:13.5px;">
        <div style="display:grid;grid-template-columns:120px 1fr;gap:10px;padding:7px 0;border-bottom:1px solid var(--border-subtle);"><dt style="color:var(--text-muted)">Username</dt><dd style="margin:0;font-weight:600">{{ data.username }}</dd></div>
        <div style="display:grid;grid-template-columns:120px 1fr;gap:10px;padding:7px 0;border-bottom:1px solid var(--border-subtle);"><dt style="color:var(--text-muted)">Email</dt><dd style="margin:0;font-weight:600">{{ data.email || 'Not set' }}</dd></div>
        <div style="display:grid;grid-template-columns:120px 1fr;gap:10px;padding:7px 0;border-bottom:1px solid var(--border-subtle);"><dt style="color:var(--text-muted)">Mobile</dt><dd style="margin:0;font-weight:600">{{ data.mobileNumber || 'Not provided' }}</dd></div>
        <div style="display:grid;grid-template-columns:120px 1fr;gap:10px;padding:7px 0;border-bottom:1px solid var(--border-subtle);"><dt style="color:var(--text-muted)">Department</dt><dd style="margin:0;font-weight:600">{{ data.department || 'Not assigned' }}</dd></div>
        <div style="display:grid;grid-template-columns:120px 1fr;gap:10px;padding:7px 0;border-bottom:1px solid var(--border-subtle);"><dt style="color:var(--text-muted)">Designation</dt><dd style="margin:0;font-weight:600">{{ data.designation || 'Faculty' }}</dd></div>
        <div style="display:grid;grid-template-columns:120px 1fr;gap:10px;padding:7px 0;"><dt style="color:var(--text-muted)">Created</dt><dd style="margin:0;font-weight:600">{{ data.createdAt ? (data.createdAt | date:'mediumDate') : 'Legacy account' }}</dd></div>
      </dl>
    </mat-dialog-content>
    <div class="dialog-actions">
      <button mat-stroked-button type="button" class="sms-btn-outline" (click)="dialogRef.close()">Close</button>
    </div>
  `
})
export class FacultyDetailsDialog {
  dialogRef = inject(MatDialogRef<FacultyDetailsDialog>);
  data = inject<FacultyProfile>(MAT_DIALOG_DATA);
}
