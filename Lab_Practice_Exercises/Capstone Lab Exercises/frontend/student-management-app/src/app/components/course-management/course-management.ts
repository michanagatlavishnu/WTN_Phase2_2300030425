import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CourseService } from '../../services/course';
import { AuthService } from '../../services/auth';
import { ToastService } from '../../services/toast';
import { Course } from '../../models/course';
import { ConfirmDialog } from '../dialogs/confirm-dialog';
import { CourseEditDialog } from '../dialogs/course-edit-dialog';

@Component({
  selector: 'app-course-management',
  standalone: true,
  imports: [
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './course-management.html',
  styleUrl: './course-management.css'
})
export class CourseManagement implements OnInit {
  private courseService = inject(CourseService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  courses = signal<Course[]>([]);
  searchText = signal('');
  sortState = signal<Sort>({ active: 'courseId', direction: 'asc' });
  pageIndex = signal(0);
  pageSize = signal(10);

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal('');

  newCourse: Course = { courseName: '', duration: '' };

  displayedColumns = ['courseId', 'courseName', 'duration', 'actions'];

  filteredCourses = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    const filtered = this.courses().filter(c =>
      !search ||
      String(c.courseId).includes(search) ||
      c.courseName.toLowerCase().includes(search) ||
      c.duration.toLowerCase().includes(search)
    );

    const sort = this.sortState();
    if (!sort.active || !sort.direction) return filtered;
    const dir = sort.direction === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      switch (sort.active) {
        case 'courseId': return ((a.courseId ?? 0) - (b.courseId ?? 0)) * dir;
        case 'courseName': return a.courseName.localeCompare(b.courseName) * dir;
        case 'duration': return a.duration.localeCompare(b.duration) * dir;
        default: return 0;
      }
    });
  });

  pagedCourses = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.filteredCourses().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.courseService.getAllCourses().subscribe({
      next: data => {
        this.courses.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load courses right now. Please try again shortly.');
        this.loading.set(false);
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchText.set(value);
    this.pageIndex.set(0);
  }

  onSortChange(sort: Sort): void {
    this.sortState.set(sort);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  addCourse(): void {
    if (!this.auth.hasRole(['ADMIN']) || this.saving()) return;

    const payload: Course = {
      courseName: this.newCourse.courseName.trim(),
      duration: this.newCourse.duration.trim()
    };

    if (payload.courseName.length < 2 || payload.courseName.length > 100 || !payload.duration) {
      this.toast.error('Enter valid course name and duration.');
      return;
    }

    this.saving.set(true);
    this.courseService.addCourse(payload).subscribe({
      next: () => {
        this.toast.success('Course added successfully.');
        this.newCourse = { courseName: '', duration: '' };
        this.saving.set(false);
        this.loadCourses();
      },
      error: err => {
        this.toast.error(err.status === 409 ? 'A course with this name already exists.' : 'Unable to add course.');
        this.saving.set(false);
      }
    });
  }

  editCourse(course: Course): void {
    if (!this.auth.hasRole(['ADMIN']) || this.saving()) return;

    this.dialog
      .open(CourseEditDialog, { data: course, width: '420px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((updated: Course | null) => {
        if (!updated || updated.courseId == null) return;
        this.saving.set(true);
        this.courseService.updateCourse(updated.courseId, updated).subscribe({
          next: () => {
            this.toast.success('Course updated successfully.');
            this.saving.set(false);
            this.loadCourses();
          },
          error: err => {
            this.toast.error(err.status === 409 ? 'A course with this name already exists.' : 'Unable to update course.');
            this.saving.set(false);
          }
        });
      });
  }

  deleteCourse(course: Course): void {
    if (!this.auth.hasRole(['ADMIN']) || course.courseId == null || this.saving()) return;

    this.dialog
      .open(ConfirmDialog, {
        width: '400px',
        maxWidth: '95vw',
        data: {
          title: 'Delete Course',
          message: `Are you sure you want to delete "${course.courseName}" (#${course.courseId})?`,
          confirmText: 'Delete Course',
          danger: true
        }
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed || course.courseId == null) return;
        this.saving.set(true);
        this.courseService.deleteCourse(course.courseId).subscribe({
          next: () => {
            this.toast.success('Course deleted successfully.');
            this.saving.set(false);
            this.loadCourses();
          },
          error: () => {
            this.toast.error('Unable to delete course.');
            this.saving.set(false);
          }
        });
      });
  }
}
