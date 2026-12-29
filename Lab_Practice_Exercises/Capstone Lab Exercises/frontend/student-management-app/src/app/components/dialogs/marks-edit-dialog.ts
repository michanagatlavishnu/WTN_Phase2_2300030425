import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Marks } from '../../models/marks';
import { Student } from '../../models/student';
import { Course } from '../../models/course';

export interface MarksEditDialogData {
  record: Marks;
  students: Student[];
  courses: Course[];
}

@Component({
  selector: 'app-marks-edit-dialog',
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
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:8px;margin:0;padding:20px 24px 4px;font-size:18px;">
      <mat-icon style="color:var(--primary)">edit</mat-icon>
      Edit Marks #{{ data.record.markId }}
    </h2>
    <form #editForm="ngForm" (ngSubmit)="save()">
      <mat-dialog-content>
        <div class="dialog-form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Student</mat-label>
            <mat-select name="studentId" [(ngModel)]="studentId" required>
              @for (s of data.students; track s.studentId) {
                <mat-option [value]="s.studentId">
                  {{ s.studentName }} — #{{ s.studentId }}
                </mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Course</mat-label>
            <mat-select name="courseId" [(ngModel)]="courseId" required>
              @for (c of data.courses; track c.courseId) {
                <mat-option [value]="c.courseId">{{ c.courseName }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Marks (0–100)</mat-label>
            <input
              matInput
              type="number"
              name="marks"
              [(ngModel)]="marks"
              min="0"
              max="100"
              required
            />
            <mat-error>Enter marks between 0 and 100.</mat-error>
          </mat-form-field>

          @if (marks !== null && marks >= 0 && marks <= 100) {
            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:8px;background:var(--bg-subtle);border:1px solid var(--border-subtle);font-size:13px;">
              <span style="color:var(--text-secondary);font-weight:500;">Result Preview</span>
              <span class="status-pill" [class]="marks >= 35 ? 'pill-pass' : 'pill-fail'">
                <mat-icon>{{ marks >= 35 ? 'check_circle' : 'cancel' }}</mat-icon>
                {{ marks >= 35 ? 'PASS' : 'FAIL' }}
              </span>
            </div>
          }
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
          Update Marks
        </button>
      </div>
    </form>
  `
})
export class MarksEditDialog {
  dialogRef = inject(MatDialogRef<MarksEditDialog>);
  data = inject<MarksEditDialogData>(MAT_DIALOG_DATA);

  studentId: number = this.data.record.studentId;
  courseId: number = this.data.record.courseId;
  marks: number | null = this.data.record.marks;

  save(): void {
    if (
      this.studentId == null ||
      this.courseId == null ||
      this.marks == null ||
      !Number.isFinite(this.marks) ||
      this.marks < 0 ||
      this.marks > 100
    ) {
      return;
    }
    this.dialogRef.close({
      markId: this.data.record.markId,
      studentId: this.studentId,
      courseId: this.courseId,
      marks: this.marks
    } as Marks);
  }
}
