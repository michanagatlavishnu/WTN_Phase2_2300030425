import {
  Component, OnInit, inject, signal, computed
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { StudentService } from '../../services/student';
import { Student } from '../../models/student';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './student-list.html',
  styleUrl: './student-list.css'
})
export class StudentList implements OnInit {

  private service = inject(StudentService);

  students = signal<Student[]>([]);
  loading = signal(false);
  error = signal('');
  message = signal('');

  totalStudents = computed(() =>
    this.students().length
  );

  totalDepartments = computed(() =>
    new Set(
      this.students().map(s => s.department)
    ).size
  );

  averageMarks = computed(() => {

    const records = this.students();

    if (!records.length) {
      return '0.0';
    }

    const total = records.reduce(
      (sum, s) => sum + s.marks, 0
    );

    return (total / records.length).toFixed(1);
  });

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {

    this.loading.set(true);
    this.error.set('');

    this.service.getStudents().subscribe({

      next: data => {
        this.students.set(data);
        this.loading.set(false);
      },

      error: () => {
        this.error.set(
          'Unable to load students. Check Spring Boot backend.'
        );
        this.loading.set(false);
      }

    });
  }

  deleteStudent(id: number): void {

    if (!confirm('Are you sure you want to delete this student?')) {
      return;
    }

    this.error.set('');
    this.message.set('');

    this.service.deleteStudent(id).subscribe({

      next: () => {
        this.message.set('Student deleted successfully!');
        this.loadStudents();
      },

      error: () => {
        this.error.set('Unable to delete student.');
      }

    });
  }
}