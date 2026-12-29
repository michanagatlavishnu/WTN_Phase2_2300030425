import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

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

import { StudentService } from '../../services/student';
import { AuthService } from '../../services/auth';
import { ToastService } from '../../services/toast';
import { Student } from '../../models/student';
import { ConfirmDialog } from '../dialogs/confirm-dialog';
import { StudentEditDialog } from '../dialogs/student-edit-dialog';
import { StudentDetailsDialog } from '../dialogs/student-details-dialog';
import { ProvisionAccountDialog } from '../dialogs/provision-account-dialog';
import { ProvisionStudentAccountRequest } from '../../models/auth';

@Component({
  selector: 'app-student-management',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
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
  templateUrl: './student-management.html',
  styleUrl: './student-management.css'
})
export class StudentManagement implements OnInit {
  private studentService = inject(StudentService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  students = signal<Student[]>([]);
  linkedStudentIds = signal<number[]>([]);
  searchText = signal('');
  selectedDepartment = signal('ALL');
  sortState = signal<Sort>({ active: 'studentId', direction: 'asc' });
  pageIndex = signal(0);
  pageSize = signal(10);

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal('');

  displayedColumns = computed(() =>
    this.auth.hasRole(['ADMIN'])
      ? ['studentId', 'studentName', 'email', 'department', 'account', 'actions']
      : ['studentId', 'studentName', 'email', 'department', 'actions']
  );

  availableDepartments = computed(() =>
    Array.from(
      new Set(this.students().map(s => s.department?.trim()).filter((d): d is string => Boolean(d)))
    ).sort()
  );

  filteredStudents = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    const dept = this.selectedDepartment();

    const filtered = this.students().filter(s => {
      const matchesDept = dept === 'ALL' || s.department === dept;
      const matchesSearch =
        !search ||
        String(s.studentId).includes(search) ||
        s.studentName.toLowerCase().includes(search) ||
        s.email.toLowerCase().includes(search) ||
        s.department.toLowerCase().includes(search);
      return matchesDept && matchesSearch;
    });

    const sort = this.sortState();
    if (!sort.active || !sort.direction) return filtered;
    const dir = sort.direction === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      switch (sort.active) {
        case 'studentId': return ((a.studentId ?? 0) - (b.studentId ?? 0)) * dir;
        case 'studentName': return a.studentName.localeCompare(b.studentName) * dir;
        case 'email': return a.email.localeCompare(b.email) * dir;
        case 'department': return a.department.localeCompare(b.department) * dir;
        default: return 0;
      }
    });
  });

  pagedStudents = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.filteredStudents().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.studentService.getAllStudents().subscribe({
      next: data => {
        this.students.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load student records right now. Please try again shortly.');
        this.loading.set(false);
      }
    });

    if (this.auth.hasRole(['ADMIN'])) {
      this.auth.getActiveLinkedStudentIds().subscribe({
        next: ids => this.linkedStudentIds.set(ids),
        error: () => this.linkedStudentIds.set([])
      });
    }
  }

  onSearchChange(value: string): void {
    this.searchText.set(value);
    this.pageIndex.set(0);
  }

  onDeptChange(value: string): void {
    this.selectedDepartment.set(value);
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
    this.selectedDepartment.set('ALL');
    this.pageIndex.set(0);
  }

  hasAccount(studentId?: number): boolean {
    return studentId != null && this.linkedStudentIds().includes(studentId);
  }

  provisionAccount(student: Student): void {
    if (!this.auth.hasRole(['ADMIN']) || student.studentId == null || this.saving()) return;

    this.dialog
      .open(ProvisionAccountDialog, { data: student, width: '440px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((payload: ProvisionStudentAccountRequest | null) => {
        if (!payload) return;
        this.saving.set(true);
        this.auth.provisionStudentAccount(payload).subscribe({
          next: created => {
            this.toast.success(`Login account "${created.username}" created for ${student.studentName}.`);
            this.linkedStudentIds.update(ids => [...ids, student.studentId!]);
            this.saving.set(false);
          },
          error: err => {
            const msg = err?.error?.message || 'Unable to create login account.';
            this.toast.error(msg);
            this.saving.set(false);
          }
        });
      });
  }

  getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase() || 'S';
  }

  viewStudentDetails(student: Student): void {
    this.dialog.open(StudentDetailsDialog, {
      data: student,
      width: '680px',
      maxWidth: '95vw'
    });
  }

  editStudent(student: Student): void {
    if (!this.auth.hasRole(['ADMIN']) || this.saving()) return;

    this.dialog
      .open(StudentEditDialog, { data: student, width: '440px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((updated: Student | null) => {
        if (!updated || updated.studentId == null) return;
        this.saving.set(true);
        this.studentService.updateStudent(updated.studentId, updated).subscribe({
          next: () => {
            this.toast.success('Student updated successfully.');
            this.saving.set(false);
            this.loadStudents();
          },
          error: err => {
            this.toast.error(
              err.status === 409 ? 'This email is already registered.' : 'Unable to update student.'
            );
            this.saving.set(false);
          }
        });
      });
  }

  deleteStudent(student: Student): void {
    if (!this.auth.hasRole(['ADMIN']) || student.studentId == null || this.saving()) return;

    this.dialog
      .open(ConfirmDialog, {
        width: '400px',
        maxWidth: '95vw',
        data: {
          title: 'Delete Student',
          message: `Are you sure you want to permanently remove ${student.studentName} (#${student.studentId})?`,
          confirmText: 'Delete Student',
          danger: true
        }
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed || student.studentId == null) return;
        this.saving.set(true);
        this.studentService.deleteStudent(student.studentId).subscribe({
          next: () => {
            this.toast.success('Student deleted successfully.');
            this.saving.set(false);
            this.loadStudents();
          },
          error: () => {
            this.toast.error('Unable to delete student.');
            this.saving.set(false);
          }
        });
      });
  }
}
