import { Component, inject, signal } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { StudentService } from '../../services/student';

@Component({
  selector: 'app-reactive-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './reactive-form.html',
  styleUrl: './reactive-form.css'
})
export class ReactiveForm {

  private fb = inject(FormBuilder);
  private service = inject(StudentService);

  departments = [
    'CSE', 'ECE', 'AIML', 'IT',
    'EEE', 'MECH', 'CIVIL'
  ];

  message = signal('');
  error = signal('');
  busy = signal(false);

  studentForm = this.fb.group({

    studentName: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(3),
      Validators.pattern(/^\s*\S.{1,}\S\s*$/)
    ]),

    email: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.email
    ]),

    department: this.fb.nonNullable.control('', [
      Validators.required
    ]),

    marks: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(0),
      Validators.max(100)
    ])

  });

  get f() {
    return this.studentForm.controls;
  }

  register(): void {

    this.message.set('');
    this.error.set('');

    const data = this.studentForm.getRawValue();

    if (
      this.studentForm.invalid ||
      data.studentName.trim().length < 3 ||
      data.marks === null ||
      !Number.isFinite(data.marks)
    ) {
      this.studentForm.markAllAsTouched();
      return;
    }

    this.busy.set(true);

    this.service.registerStudent({
      studentName: data.studentName.trim(),
      email: data.email.trim(),
      department: data.department,
      marks: data.marks
    }).subscribe({

      next: () => {
        this.reset();
        this.message.set('Student registered successfully!');
        this.busy.set(false);
      },

      error: () => {
        this.error.set('Registration failed. Check backend.');
        this.busy.set(false);
      }

    });
  }

  reset(): void {
    this.studentForm.reset();
    this.message.set('');
    this.error.set('');
  }
}