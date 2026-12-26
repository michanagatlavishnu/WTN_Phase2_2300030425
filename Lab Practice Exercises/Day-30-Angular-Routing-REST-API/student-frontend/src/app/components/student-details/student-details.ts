import {
  Component, OnInit, inject, signal
} from '@angular/core';

import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentService } from '../../services/student';
import { Student } from '../../models/student';

@Component({
  selector: 'app-student-details',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './student-details.html',
  styleUrl: './student-details.css'
})
export class StudentDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private service = inject(StudentService);

  student = signal<Student | null>(null);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {

    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    this.service.getStudentById(id).subscribe({

      next: data => {
        this.student.set(data);
        this.loading.set(false);
      },

      error: () => {
        this.error.set('Unable to load student details.');
        this.loading.set(false);
      }

    });
  }
}