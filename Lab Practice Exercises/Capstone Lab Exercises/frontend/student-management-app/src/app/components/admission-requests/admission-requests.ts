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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth';
import { ToastService } from '../../services/toast';
import { AdmissionRequest, AdmissionSummary } from '../../models/auth';
import { ConfirmDialog } from '../dialogs/confirm-dialog';
import { RejectDialog } from '../dialogs/reject-dialog';

type StatusFilter = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL';

@Component({
  selector: 'app-admission-requests',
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
    MatTooltipModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './admission-requests.html',
  styleUrl: './admission-requests.css'
})
export class AdmissionRequests implements OnInit {
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);

  requests = signal<AdmissionRequest[]>([]);
  summary = signal<AdmissionSummary>({ pendingCount: 0, approvedCount: 0, rejectedCount: 0, totalCount: 0 });
  statusFilter = signal<StatusFilter>('PENDING');
  searchText = signal('');
  sortState = signal<Sort>({ active: 'createdAt', direction: 'desc' });
  pageIndex = signal(0);
  pageSize = signal(10);

  loading = signal(false);
  actingId = signal<number | null>(null);
  errorMessage = signal('');

  displayedColumns = ['fullName', 'email', 'department', 'status', 'createdAt', 'actions'];

  filteredRequests = computed(() => {
    const sort = this.sortState();
    const list = [...this.requests()];
    if (!sort.active || !sort.direction) return list;
    const dir = sort.direction === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      switch (sort.active) {
        case 'fullName': return (a.fullName || '').localeCompare(b.fullName || '') * dir;
        case 'email': return (a.email || '').localeCompare(b.email || '') * dir;
        case 'department': return (a.department || '').localeCompare(b.department || '') * dir;
        case 'status': return a.status.localeCompare(b.status) * dir;
        case 'createdAt': return (a.createdAt || '').localeCompare(b.createdAt || '') * dir;
        default: return 0;
      }
    });
  });

  pagedRequests = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.filteredRequests().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.auth.getAdmissionSummary().subscribe({
      next: s => this.summary.set(s),
      error: () => {}
    });

    this.auth.getAdmissionRequests(this.statusFilter(), this.searchText()).subscribe({
      next: data => {
        this.requests.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load admission requests right now. Please try again shortly.');
        this.loading.set(false);
      }
    });
  }

  onStatusChange(status: StatusFilter): void {
    this.statusFilter.set(status);
    this.pageIndex.set(0);
    this.loadAll();
  }

  onSearchChange(value: string): void {
    this.searchText.set(value);
    this.pageIndex.set(0);
    this.loadAll();
  }

  onSortChange(sort: Sort): void {
    this.sortState.set(sort);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  approve(req: AdmissionRequest): void {
    if (this.actingId() !== null) return;

    this.dialog
      .open(ConfirmDialog, {
        width: '420px',
        maxWidth: '95vw',
        data: {
          title: 'Approve Student Registration',
          message: `Approve ${req.fullName} (${req.email}) for the ${req.department} department? This creates or links their student record and activates their login account.`,
          confirmText: 'Approve Account',
          danger: false
        }
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.actingId.set(req.userId);
        this.auth.approveRegistration(req.userId).subscribe({
          next: updated => {
            this.toast.success(`Approved ${updated.fullName}. Linked Student ID: #${updated.studentId}`);
            this.actingId.set(null);
            this.loadAll();
          },
          error: err => {
            const msg = err?.error?.message || 'Unable to approve request right now. Please retry.';
            this.toast.error(msg);
            this.actingId.set(null);
          }
        });
      });
  }

  reject(req: AdmissionRequest): void {
    if (this.actingId() !== null) return;

    this.dialog
      .open(RejectDialog, {
        width: '440px',
        maxWidth: '95vw',
        data: { fullName: req.fullName, username: req.username }
      })
      .afterClosed()
      .subscribe((reason: string | null) => {
        if (reason === null) return;
        this.actingId.set(req.userId);
        this.auth.rejectRegistration(req.userId, reason).subscribe({
          next: () => {
            this.toast.info(`Registration request from ${req.fullName} rejected.`);
            this.actingId.set(null);
            this.loadAll();
          },
          error: err => {
            const msg = err?.error?.message || 'Unable to reject request right now.';
            this.toast.error(msg);
            this.actingId.set(null);
          }
        });
      });
  }

  getInitials(name: string): string {
    const parts = (name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name || 'S').slice(0, 2).toUpperCase();
  }
}
