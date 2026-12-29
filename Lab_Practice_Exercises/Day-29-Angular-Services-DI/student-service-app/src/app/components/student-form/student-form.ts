import { Component, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { StudentService } from '../../services/student';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './student-form.html',
  styleUrl: './student-form.css'
})
export class StudentForm {

  studentService = inject(StudentService);

  editingId: number | null = null;

  name = '';
  department = 'CSE';
  email = '';
  marks: number | null = null;

  error = '';

  departments = [
    'CSE', 'ECE', 'AIML', 'IT',
    'EEE', 'MECH', 'CIVIL'
  ];

  constructor() {

    effect(() => {

      const student = this.studentService.selectedStudent();

      if (student) {
        this.editingId = student.id;
        this.name = student.name;
        this.department = student.department;
        this.email = student.email;
        this.marks = student.marks;
        this.error = '';
      } else {
        this.clearFields();
      }

    });
  }

  saveStudent(): void {

    this.error = '';

    if (
      !this.name.trim() ||
      !this.email.trim() ||
      this.marks === null
    ) {
      this.error = 'Please fill all required fields.';
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(this.email.trim())) {
      this.error = 'Please enter a valid email address.';
      return;
    }

    if (
      !Number.isFinite(this.marks) ||
      this.marks < 0 ||
      this.marks > 100
    ) {
      this.error = 'Marks must be between 0 and 100.';
      return;
    }

    const student = {
      name: this.name.trim(),
      department: this.department,
      email: this.email.trim(),
      marks: this.marks
    };

    if (this.editingId === null) {

      this.studentService.addStudent(student);

    } else {

      this.studentService.updateStudent({
        id: this.editingId,
        ...student
      });

    }

    this.resetForm();
  }

  private clearFields(): void {
    this.editingId = null;
    this.name = '';
    this.department = 'CSE';
    this.email = '';
    this.marks = null;
    this.error = '';
  }

  resetForm(): void {
    this.clearFields();
    this.studentService.clearSelection();
  }
}