import {
  Component, inject, OnInit, signal, computed
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { Navbar } from '../navbar/navbar';

import { MarksService } from '../../services/marks';
import { StudentService } from '../../services/student';
import { CourseService } from '../../services/course';
import { AuthService } from '../../services/auth';

import { Student } from '../../models/student';
import { Course } from '../../models/course';
import { Marks } from '../../models/marks';

@Component({
  selector: 'app-marks-management',
  standalone: true,
  imports: [
    Navbar,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './marks-management.html',
  styleUrl: './marks-management.css'
})
export class MarksManagement implements OnInit {

  private marksService = inject(MarksService);
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private auth = inject(AuthService);

  students = signal<Student[]>([]);
  courses = signal<Course[]>([]);
  marksList = signal<Marks[]>([]);

  searchText = signal('');
  loading = signal(false);
  saving = signal(false);

  successMessage = signal('');
  errorMessage = signal('');

  editing = false;
  markId: number | undefined;

  studentId: number | null = null;
  courseId: number | null = null;
  marks: number | null = null;

  displayedColumns = [
    'markId',
    'studentName',
    'courseName',
    'marks',
    'result',
    'actions'
  ];

  filteredMarks = computed(() => {

    const search = this.searchText().trim().toLowerCase();

    return this.marksList().filter(item =>
      String(item.markId).includes(search) ||
      this.getStudentName(item.studentId)
        .toLowerCase().includes(search) ||
      this.getCourseName(item.courseId)
        .toLowerCase().includes(search) ||
      String(item.marks).includes(search) ||
      this.getResult(item.marks)
        .toLowerCase().includes(search)
    );

  });

  ngOnInit(): void {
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

        this.errorMessage.set(
          'Unable to load data. Check backend services.'
        );

        this.loading.set(false);
      }

    });
  }

  getStudentName(id: number): string {

    return this.students()
      .find(student => student.studentId === id)
      ?.studentName ?? 'Student #' + id;
  }

  getCourseName(id: number): string {

    return this.courses()
      .find(course => course.courseId === id)
      ?.courseName ?? 'Course #' + id;
  }

  getResult(marks: number): string {

    return marks >= 35 ? 'PASS' : 'FAIL';
  }

  saveMarks(): void {

    if (
      !this.auth.hasRole(['ADMIN', 'FACULTY']) ||
      this.saving()
    ) {
      return;
    }

    this.successMessage.set('');
    this.errorMessage.set('');

    if (
      this.studentId == null ||
      this.courseId == null ||
      this.marks == null ||
      !Number.isFinite(this.marks) ||
      this.marks < 0 ||
      this.marks > 100
    ) {

      this.errorMessage.set(
        'Select student, course and enter marks from 0 to 100.'
      );

      return;
    }

    const payload: Marks = {
      studentId: this.studentId,
      courseId: this.courseId,
      marks: this.marks
    };

    if (this.editing && this.markId == null) {
      return;
    }

    this.saving.set(true);

    const request = this.editing
      ? this.marksService.updateMarks(
          this.markId!, payload
        )
      : this.marksService.addMarks(payload);

    request.subscribe({

      next: () => {

        this.successMessage.set(
          this.editing
            ? 'Marks updated successfully!'
            : 'Marks added successfully!'
        );

        this.resetForm();
        this.saving.set(false);
        this.loadData();
      },

      error: error => {

        if (error.status === 409) {

          this.errorMessage.set(
            'Marks already exist for this student and course.'
          );

        } else if (error.status === 404) {

          this.errorMessage.set(
            'Student or course not found.'
          );

        } else if (error.status === 503) {

          this.errorMessage.set(
            'Student or Course Service is unavailable.'
          );

        } else {

          this.errorMessage.set(
            'Unable to save marks. Please try again.'
          );
        }

        this.saving.set(false);
      }

    });
  }

  editMarks(item: Marks): void {

    if (
      !this.auth.hasRole(['ADMIN', 'FACULTY']) ||
      this.saving()
    ) {
      return;
    }

    this.editing = true;
    this.markId = item.markId;
    this.studentId = item.studentId;
    this.courseId = item.courseId;
    this.marks = item.marks;

    this.successMessage.set('');
    this.errorMessage.set('');
  }

  deleteMarks(item: Marks): void {

    if (
      !this.auth.hasRole(['ADMIN', 'FACULTY']) ||
      item.markId == null ||
      this.saving()
    ) {
      return;
    }

    if (!confirm('Delete this marks record?')) {
      return;
    }

    this.saving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    this.marksService.deleteMarks(item.markId)
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Marks deleted successfully!'
          );

          this.resetForm();
          this.saving.set(false);
          this.loadData();
        },

        error: () => {

          this.errorMessage.set(
            'Unable to delete marks.'
          );

          this.saving.set(false);
        }

      });
  }

  resetForm(): void {

    this.editing = false;
    this.markId = undefined;
    this.studentId = null;
    this.courseId = null;
    this.marks = null;
  }
}