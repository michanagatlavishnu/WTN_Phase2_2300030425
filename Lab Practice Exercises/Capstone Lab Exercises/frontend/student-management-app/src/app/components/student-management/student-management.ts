import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { Navbar } from '../navbar/navbar';
import { StudentService } from '../../services/student';
import { AuthService } from '../../services/auth';
import { Student } from '../../models/student';

@Component({
  selector: 'app-student-management',
  standalone: true,
  imports: [
    Navbar,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './student-management.html',
  styleUrl: './student-management.css'
})
export class StudentManagement implements OnInit {

  private studentService = inject(StudentService);
  auth = inject(AuthService);

  students = signal<Student[]>([]);
  searchText = signal('');

  loading = signal(false);
  saving = signal(false);

  successMessage = signal('');
  errorMessage = signal('');

  editingStudent: Student | null = null;

  displayedColumns = [
    'studentId',
    'studentName',
    'email',
    'department',
    'actions'
  ];

  filteredStudents = computed(() => {

    const search = this.searchText().trim().toLowerCase();

    return this.students().filter(student =>
      String(student.studentId).includes(search) ||
      student.studentName.toLowerCase().includes(search) ||
      student.email.toLowerCase().includes(search) ||
      student.department.toLowerCase().includes(search)
    );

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
        this.errorMessage.set('Unable to load students.');
        this.loading.set(false);
      }

    });
  }

  editStudent(student: Student): void {

    if (!this.auth.hasRole(['ADMIN'])) {
      return;
    }

    this.editingStudent = { ...student };
    this.successMessage.set('');
    this.errorMessage.set('');
  }

  updateStudent(): void {

    if (!this.auth.hasRole(['ADMIN']) || this.saving()) {
      return;
    }

    const student = this.editingStudent;

    if (!student || student.studentId == null) {
      return;
    }

    student.studentName = student.studentName.trim();
    student.email = student.email.trim();
    student.department = student.department.trim();

    if (
      student.studentName.length < 3 ||
      student.studentName.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email) ||
      !student.department
    ) {
      this.errorMessage.set('Enter valid student details.');
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');

    this.studentService
      .updateStudent(student.studentId, student)
      .subscribe({

        next: () => {
          this.successMessage.set(
            'Student updated successfully!'
          );
          this.editingStudent = null;
          this.saving.set(false);
          this.loadStudents();
        },

        error: error => {

          this.errorMessage.set(
            error.status === 409
              ? 'This email is already registered.'
              : 'Unable to update student.'
          );

          this.saving.set(false);
        }

      });
  }

  cancelEdit(): void {
    this.editingStudent = null;
    this.errorMessage.set('');
  }

  deleteStudent(student: Student): void {

    if (
      !this.auth.hasRole(['ADMIN']) ||
      student.studentId == null ||
      this.saving()
    ) {
      return;
    }

    const confirmed = confirm(
      'Are you sure you want to delete ' +
      student.studentName + '?'
    );

    if (!confirmed) {
      return;
    }

    this.saving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    this.studentService
      .deleteStudent(student.studentId)
      .subscribe({

        next: () => {
          this.successMessage.set(
            'Student deleted successfully!'
          );
          this.editingStudent = null;
          this.saving.set(false);
          this.loadStudents();
        },

        error: () => {
          this.errorMessage.set(
            'Unable to delete student.'
          );
          this.saving.set(false);
        }

      });
  }
}