import { Component, computed, inject } from '@angular/core';
import { StudentService } from '../../services/student';
import { Student } from '../../models/student';

@Component({
  selector: 'app-student-list',
  standalone: true,
  templateUrl: './student-list.html',
  styleUrl: './student-list.css'
})
export class StudentList {

  studentService = inject(StudentService);

  students = this.studentService.students;

  totalStudents = computed(() =>
    this.students().length
  );

  totalDepartments = computed(() =>
    new Set(
      this.students().map(student => student.department)
    ).size
  );

  averageMarks = computed(() => {

    const records = this.students();

    if (records.length === 0) {
      return '0.0';
    }

    const total = records.reduce(
      (sum, student) => sum + student.marks, 0
    );

    return (total / records.length).toFixed(1);
  });

  editStudent(student: Student): void {

    this.studentService.selectStudent(student);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  deleteStudent(id: number): void {

    if (window.confirm('Are you sure you want to delete this student?')) {
      this.studentService.deleteStudent(id);
    }
  }
}