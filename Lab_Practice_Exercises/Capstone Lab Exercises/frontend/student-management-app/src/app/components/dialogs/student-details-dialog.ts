import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Student } from '../../models/student';
import { Course } from '../../models/course';
import { Marks } from '../../models/marks';
import { StudentService } from '../../services/student';
import { CourseService } from '../../services/course';
import { MarksService } from '../../services/marks';

@Component({
  selector: 'app-student-details-dialog',
  standalone: true,
  imports: [DecimalPipe, MatDialogModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:18px 24px 12px;border-bottom:1px solid var(--border-subtle);gap:12px;">
      <div style="display:flex;align-items:center;gap:14px;min-width:0;">
        <div style="width:52px;height:52px;border-radius:14px;background:var(--emerald-deep);border:2px solid var(--gold);color:#fff;font:700 18px 'Plus Jakarta Sans',Inter,sans-serif;display:grid;place-items:center;flex-shrink:0;overflow:hidden;">
          @if (photoUrl()) {
            <img [src]="photoUrl()!" [alt]="student().studentName" style="width:100%;height:100%;object-fit:cover;" />
          } @else {
            {{ initials() }}
          }
        </div>
        <div style="min-width:0;">
          <h2 style="margin:0;font-size:18px;font-weight:700;color:var(--text-primary);">{{ student().studentName }}</h2>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:3px;font-size:12.5px;color:var(--text-muted);">
            <span class="id-chip">#{{ student().studentId }}</span>
            <span class="status-pill pill-teal">{{ student().department }}</span>
            <span>{{ student().email }}</span>
          </div>
        </div>
      </div>
      <button mat-icon-button type="button" aria-label="Close details" (click)="close()">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content style="padding:18px 24px;max-height:66vh;">
      @if (errorMessage()) {
        <div class="alert alert-error"><mat-icon>error_outline</mat-icon><span>{{ errorMessage() }}</span></div>
      }

      @if (loading()) {
        <div class="state-panel compact"><mat-spinner diameter="32"></mat-spinner><p>Loading academic record...</p></div>
      } @else {
        <div class="mini-stats-grid" style="grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px;margin-bottom:16px;">
          <div class="mini-stat" style="padding:12px;"><div><div class="mini-stat-value">{{ marksList().length }}</div><div class="mini-stat-label">Evaluated</div></div></div>
          <div class="mini-stat" style="padding:12px;"><div><div class="mini-stat-value">{{ marksList().length > 0 ? (averageMarks() | number:'1.1-1') + '%' : '—' }}</div><div class="mini-stat-label">Average</div></div></div>
          <div class="mini-stat" style="padding:12px;"><div><div class="mini-stat-value" style="color:var(--success-text)">{{ passedCount() }}</div><div class="mini-stat-label">Passed</div></div></div>
          <div class="mini-stat" style="padding:12px;"><div><div class="mini-stat-value" style="color:var(--error-text)">{{ failedCount() }}</div><div class="mini-stat-label">Below Passing</div></div></div>
        </div>

        <h3 style="margin:0 0 10px;font-size:14px;font-weight:700;color:var(--text-primary);">Course-wise Marks &amp; Results</h3>
        @if (marksList().length === 0) {
          <div class="state-panel compact" style="background:var(--bg-subtle);border-radius:10px;">
            <p>No marks have been recorded for this student yet.</p>
          </div>
        } @else {
          <div class="table-wrapper">
            <table class="sms-table" style="border-collapse:collapse;">
              <thead>
                <tr>
                  <th style="text-align:left;padding:10px 14px;font-size:11.5px;text-transform:uppercase;color:var(--text-secondary);background:var(--bg-subtle);">Course</th>
                  <th style="text-align:left;padding:10px 14px;font-size:11.5px;text-transform:uppercase;color:var(--text-secondary);background:var(--bg-subtle);">Marks</th>
                  <th style="text-align:left;padding:10px 14px;font-size:11.5px;text-transform:uppercase;color:var(--text-secondary);background:var(--bg-subtle);">Result</th>
                </tr>
              </thead>
              <tbody>
                @for (m of marksList(); track m.markId) {
                  <tr style="border-top:1px solid var(--border-subtle);">
                    <td style="padding:10px 14px;font-size:13.5px;font-weight:600;color:var(--text-primary);">{{ getCourseName(m.courseId) }}</td>
                    <td style="padding:10px 14px;font-size:13.5px;color:var(--text-primary);">
                      <strong>{{ m.marks }}/100</strong>
                      <div class="progress-track" style="margin-top:4px;width:96px;">
                        <div class="progress-fill" [class]="m.marks >= 75 ? 'excellent' : (m.marks >= 35 ? 'pass' : 'fail')" [style.width.%]="m.marks"></div>
                      </div>
                    </td>
                    <td style="padding:10px 14px;">
                      <span class="status-pill" [class]="m.marks >= 35 ? 'pill-pass' : 'pill-fail'">
                        {{ m.marks >= 35 ? 'PASS' : 'FAIL' }}
                      </span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </mat-dialog-content>

    <div class="dialog-actions" style="border-top:1px solid var(--border-subtle);padding-top:14px!important;">
      <button mat-stroked-button type="button" class="sms-btn-outline" (click)="close()">Close</button>
      <button mat-flat-button type="button" class="sms-btn-primary" (click)="manageMarks()">
        <mat-icon>grading</mat-icon>
        Manage Marks
      </button>
    </div>
  `
})
export class StudentDetailsDialog implements OnInit, OnDestroy {
  private dialogRef = inject(MatDialogRef<StudentDetailsDialog>);
  private data = inject<Student>(MAT_DIALOG_DATA);
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private marksService = inject(MarksService);
  private router = inject(Router);

  student = signal<Student>(this.data);
  courses = signal<Course[]>([]);
  marksList = signal<Marks[]>([]);
  photoUrl = signal<string | null>(null);
  loading = signal(true);
  errorMessage = signal('');

  initials = computed(() => {
    const parts = (this.student().studentName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (this.student().studentName || 'S').slice(0, 2).toUpperCase();
  });

  averageMarks = computed(() => {
    const list = this.marksList();
    return list.length === 0 ? 0 : list.reduce((s, m) => s + m.marks, 0) / list.length;
  });

  passedCount = computed(() => this.marksList().filter(m => m.marks >= 35).length);
  failedCount = computed(() => this.marksList().filter(m => m.marks < 35).length);

  ngOnInit(): void {
    const id = this.data.studentId;
    if (id == null) {
      this.errorMessage.set('Invalid student record.');
      this.loading.set(false);
      return;
    }

    forkJoin({
      student: this.studentService.getStudentById(id),
      courses: this.courseService.getAllCourses(),
      marks: this.marksService.getMarksByStudentId(id)
    }).subscribe({
      next: res => {
        this.student.set(res.student);
        this.courses.set(res.courses);
        this.marksList.set(res.marks);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load student academic details right now.');
        this.loading.set(false);
      }
    });

    this.studentService.getStudentPhotoBlob(id).subscribe({
      next: blob => this.photoUrl.set(URL.createObjectURL(blob)),
      error: () => {}
    });
  }

  ngOnDestroy(): void {
    const url = this.photoUrl();
    if (url) URL.revokeObjectURL(url);
  }

  getCourseName(courseId: number): string {
    return this.courses().find(c => c.courseId === courseId)?.courseName ?? `Course #${courseId}`;
  }

  manageMarks(): void {
    const id = this.student().studentId;
    this.dialogRef.close();
    this.router.navigate(['/marks'], { queryParams: id != null ? { studentId: id } : undefined });
  }

  close(): void {
    this.dialogRef.close();
  }
}
