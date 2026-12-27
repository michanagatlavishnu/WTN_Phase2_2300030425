import {
  Component, inject, OnInit, signal, computed
} from '@angular/core';

import { DecimalPipe } from '@angular/common';
import { forkJoin } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { Navbar } from '../navbar/navbar';

import { AuthService } from '../../services/auth';
import { StudentService } from '../../services/student';
import { CourseService } from '../../services/course';
import { MarksService } from '../../services/marks';

import { Student } from '../../models/student';
import { Course } from '../../models/course';
import { Marks } from '../../models/marks';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [
    Navbar,
    DecimalPipe,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.css'
})
export class StudentProfile implements OnInit {

  private auth = inject(AuthService);
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private marksService = inject(MarksService);

  student = signal<Student | null>(null);
  courses = signal<Course[]>([]);
  marksList = signal<Marks[]>([]);

  loading = signal(false);
  errorMessage = signal('');

  displayedColumns = [
    'courseName',
    'marks',
    'result'
  ];

  totalSubjects = computed(
    () => this.marksList().length
  );

  averageMarks = computed(() => {

    const records = this.marksList();

    if (records.length === 0) {
      return 0;
    }

    return records.reduce(
      (sum, item) => sum + item.marks, 0
    ) / records.length;

  });

  passedSubjects = computed(() =>
    this.marksList().filter(
      item => item.marks >= 35
    ).length
  );

  failedSubjects = computed(() =>
    this.marksList().filter(
      item => item.marks < 35
    ).length
  );

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {

    this.errorMessage.set('');

    const studentId = this.auth.getStudentId();

    if (
      !this.auth.hasRole(['STUDENT']) ||
      studentId == null
    ) {

      this.errorMessage.set(
        'No student profile is linked to this account.'
      );

      return;
    }

    this.loading.set(true);

    forkJoin({

      student: this.studentService
        .getStudentById(studentId),

      courses: this.courseService
        .getAllCourses(),

      marks: this.marksService
        .getMarksByStudentId(studentId)

    }).subscribe({

      next: data => {

        this.student.set(data.student);
        this.courses.set(data.courses);
        this.marksList.set(data.marks);

        this.loading.set(false);
      },

      error: () => {

        this.student.set(null);
        this.courses.set([]);
        this.marksList.set([]);

        this.errorMessage.set(
          'Unable to load student profile.'
        );

        this.loading.set(false);
      }

    });
  }

  getCourseName(id: number): string {

    return this.courses()
      .find(course => course.courseId === id)
      ?.courseName ?? 'Course #' + id;
  }

  getResult(marks: number): string {

    return marks >= 35 ? 'PASS' : 'FAIL';
  }
}