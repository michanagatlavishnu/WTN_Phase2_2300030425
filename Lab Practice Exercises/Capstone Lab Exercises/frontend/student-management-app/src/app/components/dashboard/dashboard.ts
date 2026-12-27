import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { Navbar } from '../navbar/navbar';
import { AuthService } from '../../services/auth';
import { StudentService } from '../../services/student';
import { CourseService } from '../../services/course';
import { MarksService } from '../../services/marks';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    Navbar,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  auth = inject(AuthService);

  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private marksService = inject(MarksService);

  totalStudents = signal<number | null>(null);
  totalCourses = signal<number | null>(null);
  totalMarks = signal<number | null>(null);

  errorMessage = signal('');

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    this.errorMessage.set('');

    this.courseService.getAllCourses().subscribe({
      next: data => this.totalCourses.set(data.length),
      error: () => this.showError()
    });

    if (this.auth.hasRole(['ADMIN', 'FACULTY'])) {

      this.studentService.getAllStudents().subscribe({
        next: data => this.totalStudents.set(data.length),
        error: () => this.showError()
      });

      this.marksService.getAllMarks().subscribe({
        next: data => this.totalMarks.set(data.length),
        error: () => this.showError()
      });

    } else if (this.auth.hasRole(['STUDENT'])) {

      const studentId = this.auth.getStudentId();

      if (studentId != null) {
        this.marksService
          .getMarksByStudentId(studentId)
          .subscribe({
            next: data => this.totalMarks.set(data.length),
            error: () => this.showError()
          });
      }
    }
  }

  private showError(): void {
    this.errorMessage.set(
      'Some dashboard data could not be loaded.'
    );
  }
}