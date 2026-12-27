import { Component, inject, signal } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';

import { Navbar } from '../navbar/navbar';
import { StudentService } from '../../services/student';

@Component({
  selector: 'app-student-registration',
  standalone: true,
  imports: [
    Navbar,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule
  ],
  templateUrl: './student-registration.html',
  styleUrl: './student-registration.css'
})
export class StudentRegistration {

  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);

  loading = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  departments = [
    'CSE',
    'ECE',
    'EEE',
    'IT',
    'AIML',
    'Mechanical',
    'Civil',
    'Other'
  ];

  studentForm = this.fb.nonNullable.group({

    studentName: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100),
        Validators.pattern(/\S/)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    department: [
      '',
      Validators.required
    ]

  });

  registerStudent(): void {

    this.successMessage.set('');
    this.errorMessage.set('');

    if (this.loading()) {
      return;
    }

    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    const student = this.studentForm.getRawValue();

    student.studentName = student.studentName.trim();
    student.email = student.email.trim();

    if (student.studentName.length < 3) {
      this.errorMessage.set(
        'Student name must contain at least 3 characters.'
      );
      return;
    }

    this.loading.set(true);

    this.studentService.registerStudent(student).subscribe({

      next: response => {

        this.successMessage.set(
          'Student registered successfully! Student ID: '
          + response.studentId
        );

        this.studentForm.reset();
        this.loading.set(false);
      },

      error: error => {

        if (error.status === 409) {

          this.errorMessage.set(
            'A student with this email already exists.'
          );

        } else if (error.status === 400) {

          this.errorMessage.set(
            'Invalid student details. Please check the form.'
          );

        } else if (error.status === 403) {

          this.errorMessage.set(
            'You are not authorized to register students.'
          );

        } else {

          this.errorMessage.set(
            'Unable to register student. Please try again.'
          );
        }

        this.loading.set(false);
      }

    });
  }

  resetForm(): void {

    this.studentForm.reset();
    this.successMessage.set('');
    this.errorMessage.set('');

  }
}