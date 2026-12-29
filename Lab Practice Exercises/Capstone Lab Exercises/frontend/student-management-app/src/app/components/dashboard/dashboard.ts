import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth';
import { StudentService } from '../../services/student';
import { CourseService } from '../../services/course';
import { MarksService } from '../../services/marks';
import { Student } from '../../models/student';
import { Course } from '../../models/course';
import { Marks } from '../../models/marks';
import { FacultyProfile } from '../../models/auth';

interface DepartmentStat {
  department: string;
  count: number;
  percentage: number;
}

interface ScoreBucket {
  label: string;
  count: number;
  percentage: number;
  tone: 'fail' | 'low' | 'mid' | 'high';
}

const DONUT_CIRCUMFERENCE = 2 * Math.PI * 52;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    DecimalPipe,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  auth = inject(AuthService);
  studentService = inject(StudentService);

  private courseService = inject(CourseService);
  private marksService = inject(MarksService);

  students = signal<Student[]>([]);
  studentProfile = signal<Student | null>(null);
  facultyProfile = signal<FacultyProfile | null>(null);
  courses = signal<Course[]>([]);
  marksList = signal<Marks[]>([]);

  totalStudents = signal<number | null>(null);
  totalCourses = signal<number | null>(null);
  totalMarks = signal<number | null>(null);
  pendingRequests = signal<number | null>(null);

  loading = signal(false);
  errorMessage = signal('');

  readonly donutCircumference = DONUT_CIRCUMFERENCE;
  readonly todayLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date());

  displayName = computed(() =>
    this.studentProfile()?.studentName || this.auth.getUsername()
  );

  greetingTitle = computed(() => {
    const role = this.auth.getRole();
    if (role === 'STUDENT') return `Welcome back, ${this.displayName()}!`;
    if (role === 'FACULTY') return `Welcome, ${this.facultyProfile()?.fullName || this.auth.getUsername()}`;
    return `Welcome, ${this.auth.getUsername()}`;
  });

  greetingSubtitle = computed(() => {
    const role = this.auth.getRole();
    if (role === 'STUDENT') {
      const dept = this.studentProfile()?.department;
      return dept
        ? `${dept} Department · ${this.todayLabel}`
        : `Student Portal · ${this.todayLabel}`;
    }
    if (role === 'FACULTY') {
      const f = this.facultyProfile();
      const parts = [f?.designation, f?.department ? `${f.department} Department` : null].filter(Boolean);
      return parts.length > 0 ? `${parts.join(' · ')} · ${this.todayLabel}` : `Faculty Portal · ${this.todayLabel}`;
    }
    return `Administration · ${this.todayLabel}`;
  });

  passedCount = computed(() => this.marksList().filter(m => m.marks >= 35).length);
  failedCount = computed(() => this.marksList().filter(m => m.marks < 35).length);

  averageScore = computed(() => {
    const list = this.marksList();
    if (list.length === 0) return null;
    return list.reduce((sum, m) => sum + m.marks, 0) / list.length;
  });

  passRate = computed(() => {
    const total = this.marksList().length;
    return total === 0 ? null : (this.passedCount() / total) * 100;
  });

  passStrokeDash = computed(() => ((this.passRate() ?? 0) / 100) * DONUT_CIRCUMFERENCE);

  scoreBuckets = computed<ScoreBucket[]>(() => {
    const list = this.marksList();
    const ranges: { label: string; min: number; max: number; tone: ScoreBucket['tone'] }[] = [
      { label: '0–34', min: 0, max: 34, tone: 'fail' },
      { label: '35–49', min: 35, max: 49, tone: 'low' },
      { label: '50–74', min: 50, max: 74, tone: 'mid' },
      { label: '75–100', min: 75, max: 100, tone: 'high' }
    ];
    const counts = ranges.map(r => list.filter(m => m.marks >= r.min && m.marks <= r.max).length);
    const maxCount = Math.max(1, ...counts);
    return ranges.map((r, i) => ({
      label: r.label,
      count: counts[i],
      percentage: list.length === 0 ? 0 : (counts[i] / maxCount) * 100,
      tone: r.tone
    }));
  });

  departmentStats = computed<DepartmentStat[]>(() => {
    const list = this.students();
    if (list.length === 0) return [];
    const map = new Map<string, number>();
    for (const s of list) {
      const dept = (s.department || 'Unspecified').trim();
      map.set(dept, (map.get(dept) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([department, count]) => ({
        department,
        count,
        percentage: (count / list.length) * 100
      }))
      .sort((a, b) => b.count - a.count);
  });

  recentMarks = computed(() =>
    [...this.marksList()]
      .sort((a, b) => (b.markId ?? 0) - (a.markId ?? 0))
      .slice(0, 5)
  );

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.errorMessage.set('');
    this.loading.set(true);

    let pending = 1;
    const finish = () => {
      pending--;
      if (pending <= 0) this.loading.set(false);
    };

    this.courseService.getAllCourses().subscribe({
      next: data => {
        this.courses.set(data);
        this.totalCourses.set(data.length);
        finish();
      },
      error: () => {
        this.showError();
        finish();
      }
    });

    if (this.auth.hasRole(['ADMIN'])) {
      pending += 1;
      this.auth.getAdmissionSummary().subscribe({
        next: summary => {
          this.pendingRequests.set(summary.pendingCount);
          finish();
        },
        error: () => {
          this.pendingRequests.set(null);
          finish();
        }
      });
    }

    if (this.auth.hasRole(['FACULTY'])) {
      this.auth.getMyFacultyProfile().subscribe({
        next: fp => this.facultyProfile.set(fp),
        error: () => {}
      });
    }

    if (this.auth.hasRole(['ADMIN', 'FACULTY'])) {
      pending += 2;
      this.studentService.getAllStudents().subscribe({
        next: data => {
          this.students.set(data);
          this.totalStudents.set(data.length);
          finish();
        },
        error: () => {
          this.showError();
          finish();
        }
      });
      this.marksService.getAllMarks().subscribe({
        next: data => {
          this.marksList.set(data);
          this.totalMarks.set(data.length);
          finish();
        },
        error: () => {
          this.showError();
          finish();
        }
      });
    } else if (this.auth.hasRole(['STUDENT'])) {
      const studentId = this.auth.getStudentId();
      if (studentId != null) {
        pending += 2;
        this.studentService.getMyProfile().subscribe({
          next: profile => {
            this.studentProfile.set(profile);
            if (profile.hasProfilePhoto) {
              this.studentService.refreshMyPhoto();
            }
            finish();
          },
          error: () => {
            finish();
          }
        });
        this.marksService.getMarksByStudentId(studentId).subscribe({
          next: data => {
            this.marksList.set(data);
            this.totalMarks.set(data.length);
            finish();
          },
          error: () => {
            this.showError();
            finish();
          }
        });
      }
    }
  }

  getStudentName(id: number): string {
    return this.students().find(s => s.studentId === id)?.studentName ?? `Student #${id}`;
  }

  getCourseName(id: number): string {
    return this.courses().find(c => c.courseId === id)?.courseName ?? `Course #${id}`;
  }

  getBarClass(marks: number): string {
    if (marks >= 75) return 'excellent';
    if (marks >= 35) return 'pass';
    return 'fail';
  }

  private showError(): void {
    this.errorMessage.set('Some academic records could not be loaded right now. Please try refreshing.');
  }
}
