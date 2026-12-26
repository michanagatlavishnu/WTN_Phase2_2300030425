import {
  Component, OnInit, inject, signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import {
  ActivatedRoute, Router, RouterLink
} from '@angular/router';

import { StudentService } from '../../services/student';
import { Student } from '../../models/student';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './student-form.html',
  styleUrl: './student-form.css'
})
export class StudentForm implements OnInit {

  private service = inject(StudentService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  studentId: number | null = null;

  student = signal<Student>({
    studentName: '',
    email: '',
    department: 'CSE',
    marks: 0
  });

  error = signal('');
  message = signal('');
  busy = signal(false);
  loading = signal(false);
  loadFailed = signal(false);

  departments = [
    'CSE', 'ECE', 'AIML', 'IT',
    'EEE', 'MECH', 'CIVIL'
  ];

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (id !== null) {

      this.studentId = Number(id);
      this.loading.set(true);

      this.service.getStudentById(this.studentId).subscribe({

        next: data => {
          this.student.set(data);
          this.loading.set(false);
        },

        error: () => {
          this.error.set('Student not found.');
          this.loading.set(false);
          this.loadFailed.set(true);
        }

      });
    }
  }

  setField<K extends keyof Student>(
    field: K, value: Student[K]
  ): void {
    this.student.update(s => ({
      ...s,
      [field]: value
    }));
  }

  saveStudent(): void {

    this.error.set('');
    this.message.set('');

    const data = this.student();

    if (!data.studentName.trim() || !data.email.trim()) {
      this.error.set('Please fill all required fields.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(data.email.trim())) {
      this.error.set('Please enter a valid email.');
      return;
    }

    if (
      !Number.isFinite(data.marks) ||
      data.marks < 0 ||
      data.marks > 100
    ) {
      this.error.set('Marks must be between 0 and 100.');
      return;
    }

    this.busy.set(true);

    const request = this.studentId === null
      ? this.service.addStudent(data)
      : this.service.updateStudent(this.studentId, data);

    request.subscribe({

      next: () => {

        this.message.set(
          this.studentId === null
            ? 'Student registered successfully!'
            : 'Student updated successfully!'
        );

        this.busy.set(false);

        if (this.studentId === null) {
          this.student.set({
            studentName: '',
            email: '',
            department: 'CSE',
            marks: 0
          });
        }
      },

      error: () => {
        this.error.set('Unable to save student. Check backend.');
        this.busy.set(false);
      }

    });
  }

  viewStudents(): void {
    this.router.navigate(['/students']);
  }
}