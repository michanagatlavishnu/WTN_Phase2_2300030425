import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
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
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth';
import { ToastService } from '../../services/toast';
import { CreateFacultyRequest, FacultyProfile, UpdateFacultyRequest } from '../../models/auth';
import { ConfirmDialog } from '../dialogs/confirm-dialog';
import { FacultyDetailsDialog, FacultyFormDialog } from '../dialogs/faculty-dialogs';

@Component({
  selector: 'app-faculty-management',
  standalone: true,
  imports: [
    DatePipe,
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
  templateUrl: './faculty-management.html',
  styleUrl: './faculty-management.css'
})
export class FacultyManagement implements OnInit {
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);

  facultyList = signal<FacultyProfile[]>([]);
  searchText = signal('');
  departmentFilter = signal('ALL');
  statusFilter = signal('ALL');
  sortState = signal<Sort>({ active: 'fullName', direction: 'asc' });
  pageIndex = signal(0);
  pageSize = signal(10);

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal('');

  displayedColumns = ['facultyId', 'fullName', 'department', 'designation', 'status', 'createdAt', 'actions'];

  availableDepartments = computed(() =>
    Array.from(
      new Set(this.facultyList().map(f => f.department?.trim()).filter((d): d is string => Boolean(d)))
    ).sort()
  );

  activeCount = computed(() => this.facultyList().filter(f => f.status === 'ACTIVE').length);
  inactiveCount = computed(() => this.facultyList().filter(f => f.status === 'INACTIVE').length);

  filteredFaculty = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    const dept = this.departmentFilter();
    const status = this.statusFilter();

    const filtered = this.facultyList().filter(f => {
      const matchesDept = dept === 'ALL' || f.department === dept;
      const matchesStatus = status === 'ALL' || f.status === status;
      const matchesSearch =
        !search ||
        (f.facultyId || '').toLowerCase().includes(search) ||
        (f.fullName || '').toLowerCase().includes(search) ||
        f.username.toLowerCase().includes(search) ||
        (f.email || '').toLowerCase().includes(search) ||
        (f.department || '').toLowerCase().includes(search) ||
        (f.designation || '').toLowerCase().includes(search);
      return matchesDept && matchesStatus && matchesSearch;
    });

    const sort = this.sortState();
    if (!sort.active || !sort.direction) return filtered;
    const dir = sort.direction === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      switch (sort.active) {
        case 'facultyId': return (a.facultyId || '').localeCompare(b.facultyId || '') * dir;
        case 'fullName': return (a.fullName || a.username).localeCompare(b.fullName || b.username) * dir;
        case 'department': return (a.department || '').localeCompare(b.department || '') * dir;
        case 'designation': return (a.designation || '').localeCompare(b.designation || '') * dir;
        case 'status': return a.status.localeCompare(b.status) * dir;
        case 'createdAt': return (a.createdAt || '').localeCompare(b.createdAt || '') * dir;
        default: return 0;
      }
    });
  });

  pagedFaculty = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.filteredFaculty().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.loadFaculty();
  }

  loadFaculty(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.auth.getAllFaculty().subscribe({
      next: list => {
        this.facultyList.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load faculty records right now. Please try again shortly.');
        this.loading.set(false);
      }
    });
  }

  addFaculty(): void {
    if (this.saving()) return;
    this.dialog
      .open(FacultyFormDialog, { data: null, width: '500px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((payload: CreateFacultyRequest | null) => {
        if (!payload) return;
        this.saving.set(true);
        this.auth.createFaculty(payload).subscribe({
          next: created => {
            this.toast.success(`Faculty account created (${created.facultyId}).`);
            this.saving.set(false);
            this.loadFaculty();
          },
          error: err => {
            this.toast.error(err?.error?.message || 'Unable to create faculty account.');
            this.saving.set(false);
          }
        });
      });
  }

  viewFaculty(faculty: FacultyProfile): void {
    this.dialog.open(FacultyDetailsDialog, { data: faculty, width: '440px', maxWidth: '95vw' });
  }

  editFaculty(faculty: FacultyProfile): void {
    if (this.saving()) return;
    this.dialog
      .open(FacultyFormDialog, { data: faculty, width: '500px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((payload: UpdateFacultyRequest | null) => {
        if (!payload) return;
        this.saving.set(true);
        this.auth.updateFaculty(faculty.userId, payload).subscribe({
          next: () => {
            this.toast.success('Faculty information updated.');
            this.saving.set(false);
            this.loadFaculty();
          },
          error: err => {
            this.toast.error(err?.error?.message || 'Unable to update faculty member.');
            this.saving.set(false);
          }
        });
      });
  }

  toggleStatus(faculty: FacultyProfile): void {
    if (this.saving()) return;
    const activate = faculty.status !== 'ACTIVE';
    this.dialog
      .open(ConfirmDialog, {
        width: '420px',
        maxWidth: '95vw',
        data: {
          title: activate ? 'Activate Faculty Account' : 'Deactivate Faculty Account',
          message: activate
            ? `Re-activate ${faculty.fullName || faculty.username}? They will be able to sign in again.`
            : `Deactivate ${faculty.fullName || faculty.username}? They will no longer be able to obtain new sign-in sessions.`,
          confirmText: activate ? 'Activate' : 'Deactivate',
          danger: !activate
        }
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.saving.set(true);
        this.auth.setFacultyStatus(faculty.userId, activate).subscribe({
          next: () => {
            this.toast.success(activate ? 'Faculty account activated.' : 'Faculty account deactivated.');
            this.saving.set(false);
            this.loadFaculty();
          },
          error: err => {
            this.toast.error(err?.error?.message || 'Unable to update account status.');
            this.saving.set(false);
          }
        });
      });
  }

  clearFilters(): void {
    this.searchText.set('');
    this.departmentFilter.set('ALL');
    this.statusFilter.set('ALL');
    this.pageIndex.set(0);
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

  getInitials(faculty: FacultyProfile): string {
    const name = (faculty.fullName || faculty.username).trim();
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }
}
