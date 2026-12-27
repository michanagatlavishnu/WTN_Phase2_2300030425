import {
  Component, inject, OnInit, signal, computed
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { Navbar } from '../navbar/navbar';
import { CourseService } from '../../services/course';
import { AuthService } from '../../services/auth';
import { Course } from '../../models/course';

@Component({
  selector: 'app-course-management',
  standalone: true,
  imports: [
    Navbar,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './course-management.html',
  styleUrl: './course-management.css'
})
export class CourseManagement implements OnInit {

  private courseService = inject(CourseService);
  auth = inject(AuthService);

  courses = signal<Course[]>([]);
  searchText = signal('');

  loading = signal(false);
  saving = signal(false);

  successMessage = signal('');
  errorMessage = signal('');

  editing = false;

  course: Course = {
    courseName: '',
    duration: ''
  };

  displayedColumns = [
    'courseId',
    'courseName',
    'duration',
    'actions'
  ];

  filteredCourses = computed(() => {

    const search = this.searchText().trim().toLowerCase();

    return this.courses().filter(course =>
      String(course.courseId).includes(search) ||
      course.courseName.toLowerCase().includes(search) ||
      course.duration.toLowerCase().includes(search)
    );

  });

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {

    this.loading.set(true);

    this.courseService.getAllCourses().subscribe({

      next: data => {
        this.courses.set(data);
        this.loading.set(false);
      },

      error: () => {
        this.errorMessage.set('Unable to load courses.');
        this.loading.set(false);
      }

    });
  }

  saveCourse(): void {

    if (!this.auth.hasRole(['ADMIN']) || this.saving()) {
      return;
    }

    this.successMessage.set('');
    this.errorMessage.set('');

    const payload: Course = {
      ...this.course,
      courseName: this.course.courseName.trim(),
      duration: this.course.duration.trim()
    };

    if (
      payload.courseName.length < 2 ||
      payload.courseName.length > 100 ||
      !payload.duration
    ) {
      this.errorMessage.set('Enter valid course details.');
      return;
    }

    if (this.editing && payload.courseId == null) {
      return;
    }

    this.saving.set(true);

    const request = this.editing
      ? this.courseService.updateCourse(
          payload.courseId!, payload
        )
      : this.courseService.addCourse(payload);

    request.subscribe({

      next: () => {

        this.successMessage.set(
          this.editing
            ? 'Course updated successfully!'
            : 'Course added successfully!'
        );

        this.resetForm();
        this.saving.set(false);
        this.loadCourses();
      },

      error: error => {

        this.errorMessage.set(
          error.status === 409
            ? 'A course with this name already exists.'
            : 'Unable to save course.'
        );

        this.saving.set(false);
      }

    });
  }

  editCourse(course: Course): void {

    if (!this.auth.hasRole(['ADMIN'])) {
      return;
    }

    this.course = { ...course };
    this.editing = true;

    this.successMessage.set('');
    this.errorMessage.set('');
  }

  deleteCourse(course: Course): void {

    if (
      !this.auth.hasRole(['ADMIN']) ||
      course.courseId == null ||
      this.saving()
    ) {
      return;
    }

    if (!confirm('Delete course: ' + course.courseName + '?')) {
      return;
    }

    this.saving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    this.courseService.deleteCourse(course.courseId)
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Course deleted successfully!'
          );

          this.resetForm();
          this.saving.set(false);
          this.loadCourses();
        },

        error: () => {

          this.errorMessage.set(
            'Unable to delete course.'
          );

          this.saving.set(false);
        }

      });
  }

  resetForm(): void {

    this.course = {
      courseName: '',
      duration: ''
    };

    this.editing = false;
  }
}