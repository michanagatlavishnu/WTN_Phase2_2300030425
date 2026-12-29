import { Component, computed, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth';
import { StudentService } from '../../services/student';
import { CourseService } from '../../services/course';
import { MarksService } from '../../services/marks';
import { ToastService } from '../../services/toast';

import { StudentProfileData, StudentProfileUpdate } from '../../models/student';
import { Course } from '../../models/course';
import { Marks } from '../../models/marks';
import { EditProfileDialog } from '../dialogs/edit-profile-dialog';
import { ConfirmDialog } from '../dialogs/confirm-dialog';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.css'
})
export class StudentProfile implements OnInit {
  auth = inject(AuthService);
  studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private marksService = inject(MarksService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);

  photoInput = viewChild<ElementRef<HTMLInputElement>>('photoInput');

  profile = signal<StudentProfileData | null>(null);
  courses = signal<Course[]>([]);
  marksList = signal<Marks[]>([]);

  loading = signal(false);
  savingProfile = signal(false);
  uploadingPhoto = signal(false);
  changingPassword = signal(false);
  errorMessage = signal('');

  // Change Password form
  currentPassword = '';
  newPassword = '';
  confirmNewPassword = '';
  newPasswordValue = signal('');
  hideCurrent = signal(true);
  hideNew = signal(true);
  hideConfirm = signal(true);
  passwordError = signal('');

  readonly reportDate = new Date();
  displayedColumns = ['courseName', 'marks', 'result'];

  totalSubjects = computed(() => this.marksList().length);

  averageMarks = computed(() => {
    const records = this.marksList();
    if (records.length === 0) return 0;
    return records.reduce((sum, item) => sum + item.marks, 0) / records.length;
  });

  passedSubjects = computed(() =>
    this.marksList().filter(item => item.marks >= 35).length
  );

  failedSubjects = computed(() =>
    this.marksList().filter(item => item.marks < 35).length
  );

  // Calculated strictly from actual saved fields
  completion = computed(() => {
    const p = this.profile();
    if (!p) return { percentage: 0, filled: 0, total: 7 };
    const checks = [
      Boolean(p.studentName?.trim()),
      Boolean(p.mobileNumber?.trim()),
      Boolean(p.dateOfBirth),
      Boolean(p.city?.trim()),
      Boolean(p.address?.trim()),
      Boolean(p.aboutMe?.trim()),
      p.hasProfilePhoto
    ];
    const filled = checks.filter(Boolean).length;
    return {
      filled,
      total: checks.length,
      percentage: Math.round((filled / checks.length) * 100)
    };
  });

  passwordStrength = computed(() => {
    const pwd = this.newPasswordValue();
    if (!pwd) return { score: 0, label: '', tone: '' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^a-zA-Z0-9]/.test(pwd) || pwd.length >= 12) score++;
    if (score <= 1) return { score: 25, label: 'Weak', tone: 'weak' };
    if (score === 2) return { score: 50, label: 'Fair', tone: 'fair' };
    if (score === 3) return { score: 75, label: 'Good', tone: 'good' };
    return { score: 100, label: 'Strong', tone: 'strong' };
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.errorMessage.set('');
    const studentId = this.auth.getStudentId();

    if (!this.auth.hasRole(['STUDENT']) || studentId == null) {
      this.errorMessage.set('No student profile is linked to this account.');
      return;
    }

    this.loading.set(true);

    forkJoin({
      profile: this.studentService.getMyProfile(),
      courses: this.courseService.getAllCourses(),
      marks: this.marksService.getMarksByStudentId(studentId)
    }).subscribe({
      next: data => {
        this.profile.set(data.profile);
        this.courses.set(data.courses);
        this.marksList.set(data.marks);
        if (data.profile.hasProfilePhoto) {
          this.studentService.refreshMyPhoto();
        } else {
          this.studentService.myPhotoUrl.set(null);
        }
        this.loading.set(false);
      },
      error: () => {
        this.profile.set(null);
        this.courses.set([]);
        this.marksList.set([]);
        this.errorMessage.set('Unable to load your profile right now. Please try again shortly.');
        this.loading.set(false);
      }
    });
  }

  openEditDialog(): void {
    const current = this.profile();
    if (!current || this.savingProfile()) return;

    this.dialog
      .open(EditProfileDialog, { data: current, width: '520px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((payload: StudentProfileUpdate | null) => {
        if (!payload) return;
        this.savingProfile.set(true);
        this.studentService.updateMyProfile(payload).subscribe({
          next: updated => {
            this.profile.set(updated);
            this.savingProfile.set(false);
            this.toast.success('Profile updated successfully.');
          },
          error: err => {
            this.savingProfile.set(false);
            const msg = err?.error?.message || 'Unable to update your profile right now.';
            this.toast.error(msg);
          }
        });
      });
  }

  triggerPhotoUpload(): void {
    this.photoInput()?.nativeElement.click();
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      this.toast.error('Please choose a valid JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      this.toast.error('Profile photo must be 2 MB or smaller.');
      return;
    }

    this.uploadingPhoto.set(true);
    this.studentService.uploadMyPhoto(file).subscribe({
      next: updated => {
        this.profile.set(updated);
        this.studentService.refreshMyPhoto();
        this.uploadingPhoto.set(false);
        this.toast.success('Profile photo updated.');
      },
      error: err => {
        this.uploadingPhoto.set(false);
        const msg = err?.error?.message || 'Unable to upload photo. Please try a different image.';
        this.toast.error(msg);
      }
    });
  }

  removePhoto(): void {
    if (!this.profile()?.hasProfilePhoto || this.uploadingPhoto()) return;

    this.dialog
      .open(ConfirmDialog, {
        width: '400px',
        maxWidth: '95vw',
        data: {
          title: 'Remove Profile Photo',
          message: 'Remove your uploaded photo and return to showing your initials?',
          confirmText: 'Remove Photo',
          danger: true
        }
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.uploadingPhoto.set(true);
        this.studentService.deleteMyPhoto().subscribe({
          next: () => {
            const current = this.profile();
            if (current) {
              this.profile.set({ ...current, hasProfilePhoto: false, profilePhotoUpdatedAt: null });
            }
            this.uploadingPhoto.set(false);
            this.toast.info('Profile photo removed.');
          },
          error: () => {
            this.uploadingPhoto.set(false);
            this.toast.error('Unable to remove photo right now.');
          }
        });
      });
  }

  changePassword(): void {
    this.passwordError.set('');
    if (this.changingPassword()) return;

    if (!this.currentPassword || !this.newPassword || !this.confirmNewPassword) {
      this.passwordError.set('Please complete all password fields.');
      return;
    }
    if (this.newPassword !== this.confirmNewPassword) {
      this.passwordError.set('New password and confirmation do not match.');
      return;
    }
    if (this.newPassword.length < 8 || !/[a-zA-Z]/.test(this.newPassword) || !/\d/.test(this.newPassword)) {
      this.passwordError.set('New password must be at least 8 characters and include letters and numbers.');
      return;
    }

    this.changingPassword.set(true);
    this.auth.changePassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
      confirmNewPassword: this.confirmNewPassword
    }).subscribe({
      next: res => {
        this.changingPassword.set(false);
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmNewPassword = '';
        this.newPasswordValue.set('');
        this.toast.success(res.message || 'Password updated. Please sign in again.');
        this.auth.logout();
      },
      error: err => {
        this.changingPassword.set(false);
        const msg = err?.error?.message || 'Unable to change password right now.';
        this.passwordError.set(msg);
      }
    });
  }

  printReport(): void {
    window.print();
  }

  getCourseName(id: number): string {
    return this.courses().find(course => course.courseId === id)?.courseName ?? 'Course #' + id;
  }

  getResult(marks: number): string {
    return marks >= 35 ? 'PASS' : 'FAIL';
  }

  getBarClass(marks: number): string {
    if (marks >= 75) return 'excellent';
    if (marks >= 35) return 'pass';
    return 'fail';
  }

  getInitials(name: string): string {
    const parts = (name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name || 'ST').slice(0, 2).toUpperCase();
  }
}
