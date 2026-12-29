import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { StudentProfileData, StudentProfileUpdate } from '../../models/student';

@Component({
  selector: 'app-edit-profile-dialog',
  standalone: true,
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:8px;margin:0;padding:20px 24px 6px;font-size:18px;">
      <mat-icon style="color:var(--primary)">edit</mat-icon>
      Edit Personal Profile
    </h2>
    <form #profileForm="ngForm" (ngSubmit)="save()">
      <mat-dialog-content style="max-height:70vh;">
        <p style="margin:0 0 14px;color:var(--text-muted);font-size:13px;">
          Official academic details (Student ID, email, and department) are read-only and managed by administration.
        </p>

        @if (error()) {
          <div class="alert alert-error" style="font-size:12.5px;padding:9px 12px;">
            <mat-icon>error_outline</mat-icon>
            <span>{{ error() }}</span>
          </div>
        }

        <div class="dialog-form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Full Name</mat-label>
            <input matInput name="studentName" [(ngModel)]="studentName" required minlength="3" maxlength="100" />
            <mat-error>Enter 3–100 characters.</mat-error>
          </mat-form-field>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
            <mat-form-field appearance="outline">
              <mat-label>Mobile Number (optional)</mat-label>
              <input matInput name="mobileNumber" [(ngModel)]="mobileNumber" maxlength="20" placeholder="+91 9876543210" />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Date of Birth (optional)</mat-label>
              <input matInput type="date" name="dateOfBirth" [(ngModel)]="dateOfBirth" [max]="todayIso" />
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline">
            <mat-label>City (optional)</mat-label>
            <input matInput name="city" [(ngModel)]="city" maxlength="80" placeholder="e.g., Hyderabad" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Address (optional)</mat-label>
            <textarea matInput rows="2" name="address" [(ngModel)]="address" maxlength="300"></textarea>
            <mat-hint align="end">{{ address.length }}/300</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>About Me (optional)</mat-label>
            <textarea matInput rows="3" name="aboutMe" [(ngModel)]="aboutMe" maxlength="500" placeholder="Short academic bio or interests..."></textarea>
            <mat-hint align="end">{{ aboutMe.length }}/500</mat-hint>
          </mat-form-field>
        </div>
      </mat-dialog-content>

      <div class="dialog-actions">
        <button mat-stroked-button type="button" class="sms-btn-outline" (click)="dialogRef.close(null)">
          Cancel
        </button>
        <button mat-flat-button type="submit" class="sms-btn-primary" [disabled]="profileForm.invalid">
          <mat-icon>save</mat-icon>
          Save Changes
        </button>
      </div>
    </form>
  `
})
export class EditProfileDialog {
  dialogRef = inject(MatDialogRef<EditProfileDialog>);
  private data = inject<StudentProfileData>(MAT_DIALOG_DATA);

  readonly todayIso = new Date().toISOString().split('T')[0];

  studentName = this.data.studentName || '';
  mobileNumber = this.data.mobileNumber || '';
  dateOfBirth = this.data.dateOfBirth || '';
  city = this.data.city || '';
  address = this.data.address || '';
  aboutMe = this.data.aboutMe || '';
  error = signal('');

  save(): void {
    this.error.set('');
    const trimmedName = this.studentName.trim();
    if (trimmedName.length < 3) {
      this.error.set('Full name must contain at least 3 characters.');
      return;
    }

    const phone = this.mobileNumber.trim();
    if (phone && !/^[0-9+()\-\s]{7,20}$/.test(phone)) {
      this.error.set('Enter a valid mobile number (7–20 digits/symbols).');
      return;
    }

    const payload: StudentProfileUpdate = {
      studentName: trimmedName,
      mobileNumber: phone || null,
      dateOfBirth: this.dateOfBirth || null,
      city: this.city.trim() || null,
      address: this.address.trim() || null,
      aboutMe: this.aboutMe.trim() || null
    };
    this.dialogRef.close(payload);
  }
}
