import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Student } from '../../models/student';

@Component({
  selector: 'app-student-edit-dialog',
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
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:8px;margin:0;padding:20px 24px 4px;font-size:18px;">
      <mat-icon style="color:var(--primary)">edit</mat-icon>
      Edit Student #{{ student.studentId }}
    </h2>
    <form #editForm="ngForm" (ngSubmit)="save()">
      <mat-dialog-content>
        <div class="dialog-form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Student Name</mat-label>
            <input
              matInput
              name="studentName"
              [(ngModel)]="student.studentName"
              required
              minlength="3"
              maxlength="100"
            />
            <mat-error>Enter a valid name (3–100 characters).</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Email Address</mat-label>
            <input
              matInput
              name="email"
              type="email"
              [(ngModel)]="student.email"
              required
              email
            />
            <mat-error>Enter a valid email address.</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Department</mat-label>
            <input
              matInput
              name="department"
              [(ngModel)]="student.department"
              required
            />
            <mat-error>Department is required.</mat-error>
          </mat-form-field>
        </div>
      </mat-dialog-content>
      <div class="dialog-actions">
        <button mat-stroked-button type="button" class="sms-btn-outline" (click)="dialogRef.close(null)">
          Cancel
        </button>
        <button
          mat-flat-button
          type="submit"
          class="sms-btn-primary"
          [disabled]="editForm.invalid"
        >
          <mat-icon>save</mat-icon>
          Save Changes
        </button>
      </div>
    </form>
  `
})
export class StudentEditDialog {
  dialogRef = inject(MatDialogRef<StudentEditDialog>);
  private raw = inject<Student>(MAT_DIALOG_DATA);
  student: Student = { ...this.raw };

  save(): void {
    const trimmed: Student = {
      ...this.student,
      studentName: this.student.studentName.trim(),
      email: this.student.email.trim(),
      department: this.student.department.trim()
    };
    if (
      trimmed.studentName.length < 3 ||
      trimmed.studentName.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email) ||
      !trimmed.department
    ) {
      return;
    }
    this.dialogRef.close(trimmed);
  }
}
