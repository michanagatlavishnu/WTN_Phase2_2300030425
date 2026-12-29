import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { StudentService } from '../../services/student';

@Component({
  selector: 'app-template-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './template-form.html',
  styleUrl: './template-form.css'
})
export class TemplateForm {

  private service = inject(StudentService);

  student = {
    studentName: '',
    email: '',
    department: '',
    marks: null as number | null
  };

  departments = [
    'CSE', 'ECE', 'AIML', 'IT',
    'EEE', 'MECH', 'CIVIL'
  ];

  message = signal('');
  error = signal('');
  busy = signal(false);

  register(form: NgForm): void {

    this.message.set('');
    this.error.set('');

    if (
      form.invalid ||
      this.student.studentName.trim().length < 3 ||
      this.student.marks === null ||
      !Number.isFinite(this.student.marks)
    ) {
      form.control.markAllAsTouched();
      return;
    }

    this.busy.set(true);

    this.service.registerStudent({
      studentName: this.student.studentName.trim(),
      email: this.student.email.trim(),
      department: this.student.department,
      marks: this.student.marks
    }).subscribe({

      next: () => {
        this.reset(form);
        this.message.set('Student registered successfully!');
        this.busy.set(false);
      },

      error: () => {
        this.error.set('Registration failed. Check backend.');
        this.busy.set(false);
      }

    });
  }

  reset(form: NgForm): void {

    this.student = {
      studentName: '',
      email: '',
      department: '',
      marks: null
    };

    form.resetForm(this.student);

    this.message.set('');
    this.error.set('');
  }
}