import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { MarksService } from '../../services/marks';
import { StudentService } from '../../services/student';
import { CourseService } from '../../services/course';
import { AuthService } from '../../services/auth';
import { ToastService } from '../../services/toast';
import { Student } from '../../models/student';
import { Course } from '../../models/course';
import { Marks } from '../../models/marks';
import { ConfirmDialog } from '../dialogs/confirm-dialog';
import { MarksEditDialog } from '../dialogs/marks-edit-dialog';

type ResultFilter = 'ALL' | 'PASS' | 'FAIL';

@Component({
  selector: 'app-marks-management',
  standalone: true,
  imports: [
    DecimalPipe,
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
    MatSelectModule,
    MatTooltipModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './marks-management.html',
  styleUrl: './marks-management.css'
})
export class MarksManagement implements OnInit {
  private marksService = inject(MarksService);
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);

  students = signal<Student[]>([]);
  courses = signal<Course[]>([]);
  marksList = signal<Marks[]>([]);

  searchText = signal('');
  resultFilter = signal<ResultFilter>('ALL');
  sortState = signal<Sort>({ active: 'markId', direction: 'desc' });
  pageIndex = signal(0);
  pageSize = signal(10);

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal('');

  studentId: number | null = null;
  courseId: number | null = null;
  marks: number | null = null;

  displayedColumns = ['markId', 'studentName', 'courseName', 'marks', 'result', 'actions'];

  passedCount = computed(() => this.marksList().filter(i => i.marks >= 35).length);
  failedCount = computed(() => this.marksList().filter(i => i.marks < 35).length);
  averageMarks = computed(() => {
    const list = this.marksList();
    if (list.length === 0) return null;
    return list.reduce((s, i) => s + i.marks, 0) / list.length;
  });

  filteredMarks = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    const filter = this.resultFilter();

    const filtered = this.marksList().filter(item => {
      const result = this.getResult(item.marks);
      const matchesFilter = filter === 'ALL' || result === filter;
      const matchesSearch =
        !search ||
        String(item.markId).includes(search) ||
        this.getStudentName(item.studentId).toLowerCase().includes(search) ||
        this.getCourseName(item.courseId).toLowerCase().includes(search) ||
        String(item.marks).includes(search) ||
        result.toLowerCase().includes(search);
      return matchesFilter && matchesSearch;
    });

    const sort = this.sortState();
    if (!sort.active || !sort.direction) return filtered;
    const dir = sort.direction === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      switch (sort.active) {
        case 'markId': return ((a.markId ?? 0) - (b.markId ?? 0)) * dir;
        case 'studentName': return this.getStudentName(a.studentId).localeCompare(this.getStudentName(b.studentId)) * dir;
        case 'courseName': return this.getCourseName(a.courseId).localeCompare(this.getCourseName(b.courseId)) * dir;
        case 'marks': return (a.marks - b.marks) * dir;
        case 'result': return this.getResult(a.marks).localeCompare(this.getResult(b.marks)) * dir;
        default: return 0;
      }
    });
  });

  pagedMarks = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.filteredMarks().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    const preselected = Number(this.route.snapshot.queryParamMap.get('studentId'));
    if (Number.isFinite(preselected) && preselected > 0) {
      this.studentId = preselected;
    }
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    forkJoin({
      students: this.studentService.getAllStudents(),
      courses: this.courseService.getAllCourses(),
      marks: this.marksService.getAllMarks()
    }).subscribe({
      next: data => {
        this.students.set(data.students);
        this.courses.set(data.courses);
        this.marksList.set(data.marks);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load academic records right now. Please try again shortly.');
        this.loading.set(false);
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchText.set(value);
    this.pageIndex.set(0);
  }

  onResultFilterChange(value: ResultFilter): void {
    this.resultFilter.set(value);
    this.pageIndex.set(0);
  }

  onSortChange(sort: Sort): void {
    this.sortState.set(sort);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  clearFilters(): void {
    this.searchText.set('');
    this.resultFilter.set('ALL');
    this.pageIndex.set(0);
  }

  getStudentName(id: number): string {
    return this.students().find(s => s.studentId === id)?.studentName ?? 'Student #' + id;
  }

  getCourseName(id: number): string {
    return this.courses().find(c => c.courseId === id)?.courseName ?? 'Course #' + id;
  }

  getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase() || 'S';
  }

  getResult(marks: number): string {
    return marks >= 35 ? 'PASS' : 'FAIL';
  }

  getBarClass(marks: number): string {
    if (marks >= 75) return 'excellent';
    if (marks >= 35) return 'pass';
    return 'fail';
  }

  addMarks(): void {
    if (!this.auth.hasRole(['ADMIN', 'FACULTY']) || this.saving()) return;

    if (
      this.studentId == null ||
      this.courseId == null ||
      this.marks == null ||
      !Number.isFinite(this.marks) ||
      this.marks < 0 ||
      this.marks > 100
    ) {
      this.toast.error('Select student, course and enter marks from 0 to 100.');
      return;
    }

    this.saving.set(true);
    this.marksService.addMarks({
      studentId: this.studentId,
      courseId: this.courseId,
      marks: this.marks
    }).subscribe({
      next: () => {
        this.toast.success('Marks added successfully.');
        this.studentId = null;
        this.courseId = null;
        this.marks = null;
        this.saving.set(false);
        this.loadData();
      },
      error: err => {
        this.handleSaveError(err);
        this.saving.set(false);
      }
    });
  }

  editMarks(item: Marks): void {
    if (!this.auth.hasRole(['ADMIN', 'FACULTY']) || this.saving()) return;

    this.dialog
      .open(MarksEditDialog, {
        width: '440px',
        maxWidth: '95vw',
        data: { record: item, students: this.students(), courses: this.courses() }
      })
      .afterClosed()
      .subscribe((updated: Marks | null) => {
        if (!updated || updated.markId == null) return;
        this.saving.set(true);
        this.marksService.updateMarks(updated.markId, {
          studentId: updated.studentId,
          courseId: updated.courseId,
          marks: updated.marks
        }).subscribe({
          next: () => {
            this.toast.success('Marks updated successfully.');
            this.saving.set(false);
            this.loadData();
          },
          error: err => {
            this.handleSaveError(err);
            this.saving.set(false);
          }
        });
      });
  }

  deleteMarks(item: Marks): void {
    if (!this.auth.hasRole(['ADMIN', 'FACULTY']) || item.markId == null || this.saving()) return;

    this.dialog
      .open(ConfirmDialog, {
        width: '400px',
        maxWidth: '95vw',
        data: {
          title: 'Delete Marks Record',
          message: `Remove marks for ${this.getStudentName(item.studentId)} in ${this.getCourseName(item.courseId)} (${item.marks}/100)?`,
          confirmText: 'Delete Record',
          danger: true
        }
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed || item.markId == null) return;
        this.saving.set(true);
        this.marksService.deleteMarks(item.markId).subscribe({
          next: () => {
            this.toast.success('Marks record deleted.');
            this.saving.set(false);
            this.loadData();
          },
          error: () => {
            this.toast.error('Unable to delete marks record.');
            this.saving.set(false);
          }
        });
      });
  }

  private handleSaveError(error: { status?: number }): void {
    if (error.status === 409) {
      this.toast.error('Marks already exist for this student and course.');
    } else if (error.status === 404) {
      this.toast.error('Student or course not found.');
    } else if (error.status === 503) {
      this.toast.error('Records could not be verified right now. Please try again shortly.');
    } else {
      this.toast.error('Unable to save marks. Please try again.');
    }
  }
}
