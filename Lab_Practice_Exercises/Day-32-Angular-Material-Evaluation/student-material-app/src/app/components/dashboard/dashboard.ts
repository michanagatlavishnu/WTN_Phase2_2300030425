import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  inject,
  signal,
  computed
} from '@angular/core';

import { MatToolbarModule }
  from '@angular/material/toolbar';

import { MatSidenavModule }
  from '@angular/material/sidenav';

import { MatButtonModule }
  from '@angular/material/button';

import { MatCardModule }
  from '@angular/material/card';

import { MatFormFieldModule }
  from '@angular/material/form-field';

import { MatInputModule }
  from '@angular/material/input';

import {
  MatTableModule,
  MatTableDataSource
} from '@angular/material/table';

import {
  MatPaginator,
  MatPaginatorModule
} from '@angular/material/paginator';

import {
  MatSort,
  MatSortModule
} from '@angular/material/sort';

import {
  MatDialog,
  MatDialogModule
} from '@angular/material/dialog';

import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';

import { MatProgressSpinnerModule }
  from '@angular/material/progress-spinner';

import { Student } from '../../models/student';

import { StudentService }
  from '../../services/student';

import { StudentDialog }
  from '../student-dialog/student-dialog';

import { DeleteDialog }
  from '../delete-dialog/delete-dialog';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatSidenavModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard
  implements OnInit, AfterViewInit {

  private service = inject(StudentService);

  private dialog = inject(MatDialog);

  private snackBar = inject(MatSnackBar);

  students = signal<Student[]>([]);

  loading = signal(false);

  deleting = signal(false);

  error = signal('');

  displayedColumns = [
    'studentId',
    'studentName',
    'email',
    'department',
    'marks',
    'result',
    'actions'
  ];

  dataSource = new MatTableDataSource<Student>([]);

  @ViewChild(MatPaginator)
  paginator!: MatPaginator;

  @ViewChild(MatSort)
  sort!: MatSort;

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

    if (records.length === 0) {
      return '0.0';
    }

    const total = records.reduce(
      (sum, student) => sum + student.marks,
      0
    );

    return (total / records.length).toFixed(1);
  });

  passedStudents = computed(() =>
    this.students().filter(
      student => student.marks >= 35
    ).length
  );

  ngOnInit(): void {
    this.loadStudents();
  }

  ngAfterViewInit(): void {

    this.dataSource.paginator = this.paginator;

    this.dataSource.sort = this.sort;
  }

  loadStudents(): void {

    this.loading.set(true);
    this.error.set('');

    this.service.getStudents().subscribe({

      next: data => {

        this.students.set(data);

        this.dataSource.data = data;

        this.loading.set(false);
      },

      error: () => {

        this.error.set(
          'Unable to load records. Check Spring Boot backend.'
        );

        this.loading.set(false);
      }

    });
  }

  applyFilter(event: Event): void {

    const value =
      (event.target as HTMLInputElement).value;

    this.dataSource.filter =
      value.trim().toLowerCase();

    this.dataSource.paginator?.firstPage();
  }

  addStudent(): void {

    const dialogRef = this.dialog.open(
      StudentDialog,
      {
        width: '500px',
        maxWidth: '95vw',
        data: null
      }
    );

    dialogRef.afterClosed().subscribe(result => {

      if (result === 'added') {

        this.loadStudents();

        this.showMessage(
          'Student registered successfully!'
        );
      }

    });
  }

  editStudent(student: Student): void {

    if (student.studentId === undefined) {
      return;
    }

    this.service.getStudentById(
      student.studentId
    ).subscribe({

      next: data => {

        const dialogRef = this.dialog.open(
          StudentDialog,
          {
            width: '500px',
            maxWidth: '95vw',
            data: data
          }
        );

        dialogRef.afterClosed().subscribe(result => {

          if (result === 'updated') {

            this.loadStudents();

            this.showMessage(
              'Student updated successfully!'
            );
          }

        });
      },

      error: () => {

        this.showMessage(
          'Unable to retrieve student details.'
        );
      }

    });
  }

  deleteStudent(student: Student): void {

    const id = student.studentId;

    if (id === undefined || this.deleting()) {
      return;
    }

    const dialogRef = this.dialog.open(
      DeleteDialog,
      {
        width: '400px',
        data: student
      }
    );

    dialogRef.afterClosed().subscribe(confirmed => {

      if (confirmed) {

        this.deleting.set(true);

        this.service.deleteStudent(id).subscribe({

          next: () => {

            this.deleting.set(false);

            this.loadStudents();

            this.showMessage(
              'Student deleted successfully!'
            );
          },

          error: () => {

            this.deleting.set(false);

            this.showMessage(
              'Unable to delete student.'
            );
          }

        });
      }

    });
  }

  showMessage(message: string): void {

    this.snackBar.open(
      message,
      'Close',
      {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top'
      }
    );
  }
}