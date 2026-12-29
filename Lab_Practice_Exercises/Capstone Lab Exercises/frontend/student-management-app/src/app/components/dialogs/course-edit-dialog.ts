import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Course } from '../../models/course';

@Component({
  selector: 'app-course-edit-dialog',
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
      Edit Course #{{ course.courseId }}
    </h2>
    <form #editForm="ngForm" (ngSubmit)="save()">
      <mat-dialog-content>
        <div class="dialog-form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Course Name</mat-label>
            <input
              matInput
              name="courseName"
              [(ngModel)]="course.courseName"
              required
              minlength="2"
              maxlength="100"
            />
            <mat-error>Enter a valid course name (2–100 characters).</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Duration</mat-label>
            <input
              matInput
              name="duration"
              [(ngModel)]="course.duration"
              placeholder="e.g., 3 Months"
              required
            />
            <mat-error>Course duration is required.</mat-error>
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
          Update Course
        </button>
      </div>
    </form>
  `
})
export class CourseEditDialog {
  dialogRef = inject(MatDialogRef<CourseEditDialog>);
  private raw = inject<Course>(MAT_DIALOG_DATA);
  course: Course = { ...this.raw };

  save(): void {
    const trimmed: Course = {
      ...this.course,
      courseName: this.course.courseName.trim(),
      duration: this.course.duration.trim()
    };
    if (trimmed.courseName.length < 2 || trimmed.courseName.length > 100 || !trimmed.duration) {
      return;
    }
    this.dialogRef.close(trimmed);
  }
}
