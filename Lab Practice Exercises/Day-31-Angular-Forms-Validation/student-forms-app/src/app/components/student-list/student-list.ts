import {
  Component, OnInit, inject, signal
} from '@angular/core';

import { StudentService } from '../../services/student';
import { Student } from '../../models/student';

@Component({
  selector: 'app-student-list',
  standalone: true,
  templateUrl: './student-list.html',
  styleUrl: './student-list.css'
})
export class StudentList implements OnInit {

  private service = inject(StudentService);

  students = signal<Student[]>([]);
  error = signal('');
  loading = signal(false);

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
        this.error.set('Unable to load student records.');
        this.loading.set(false);
      }

    });
  }
}