import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { StudentService } from '../../services/student';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-student-registration',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './student-registration.html',
  styleUrl: './student-registration.css'
})
export class StudentRegistration {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private toast = inject(ToastService);

  loading = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  departments = ['CSE', 'ECE', 'EEE', 'IT', 'AIML', 'Mechanical', 'Civil', 'Other'];

  studentForm = this.fb.nonNullable.group({
    studentName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100), Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email]],
    department: ['', Validators.required]
  });

  registerStudent(): void {
    this.successMessage.set('');
    this.errorMessage.set('');
    if (this.loading()) return;

    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    const student = this.studentForm.getRawValue();
    student.studentName = student.studentName.trim();
    student.email = student.email.trim();

    if (student.studentName.length < 3) {
      this.errorMessage.set('Student name must contain at least 3 characters.');
      return;
    }

    this.loading.set(true);

    this.studentService.registerStudent(student).subscribe({
      next: response => {
        const msg = 'Student registered successfully! ID: #' + response.studentId;
        this.successMessage.set(msg);
        this.toast.success(msg);
        this.studentForm.reset();
        this.loading.set(false);
      },
      error: error => {
        let msg = 'Unable to register student. Please try again.';
        if (error.status === 409) msg = 'A student with this email already exists.';
        else if (error.status === 400) msg = 'Invalid student details. Please check the form.';
        else if (error.status === 403) msg = 'You are not authorized to register students.';
        this.errorMessage.set(msg);
        this.toast.error(msg);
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
