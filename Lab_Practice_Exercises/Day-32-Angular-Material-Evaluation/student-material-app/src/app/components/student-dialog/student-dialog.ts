import {
  Component, inject, signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogModule
} from '@angular/material/dialog';

import { MatFormFieldModule }
  from '@angular/material/form-field';

import { MatInputModule }
  from '@angular/material/input';

import { MatSelectModule }
  from '@angular/material/select';

import { MatButtonModule }
  from '@angular/material/button';

import { Student } from '../../models/student';
import { StudentService } from '../../services/student';

@Component({
  selector: 'app-student-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './student-dialog.html',
  styleUrl: './student-dialog.css'
})
export class StudentDialog {

  private fb = inject(FormBuilder);

  private service = inject(StudentService);

  private dialogRef =
    inject(MatDialogRef<StudentDialog>);

  data = inject<Student | null>(MAT_DIALOG_DATA);

  busy = signal(false);
  error = signal('');

  departments = [
    'CSE',
    'ECE',
    'AIML',
    'IT',
    'EEE',
    'MECH',
    'CIVIL'
  ];

  studentForm = this.fb.group({

    studentName: this.fb.nonNullable.control(
      this.data?.studentName ?? '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern(/^\s*\S.{1,}\S\s*$/)
      ]
    ),

    email: this.fb.nonNullable.control(
      this.data?.email ?? '',
      [
        Validators.required,
        Validators.email
      ]
    ),

    department: this.fb.nonNullable.control(
      this.data?.department ?? '',
      Validators.required
    ),

    marks: this.fb.control<number | null>(
      this.data?.marks ?? null,
      [
        Validators.required,
        Validators.min(0),
        Validators.max(100)
      ]
    )

  });

  save(): void {

    if (this.busy()) {
      return;
    }

    this.error.set('');

    const value = this.studentForm.getRawValue();

    if (
      this.studentForm.invalid ||
      value.studentName.trim().length < 3 ||
      value.marks === null ||
      !Number.isFinite(value.marks)
    ) {

      this.studentForm.markAllAsTouched();
      return;
    }

    const student: Student = {
      studentName: value.studentName.trim(),
      email: value.email.trim(),
      department: value.department,
      marks: value.marks
    };

    this.busy.set(true);
    this.dialogRef.disableClose = true;

    const request = this.data?.studentId
      ? this.service.updateStudent(
          this.data.studentId, student
        )
      : this.service.addStudent(student);

    request.subscribe({

      next: () => {

        this.dialogRef.close(
          this.data ? 'updated' : 'added'
        );
      },

      error: () => {

        this.error.set(
          'Unable to save student. Check backend.'
        );

        this.busy.set(false);
        this.dialogRef.disableClose = false;
      }

    });
  }

  cancel(): void {
    this.dialogRef.close();
  }
}