import { Component } from '@angular/core';
import { StudentCard } from '../student-card/student-card';
import { Student } from '../../models/student';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [StudentCard],
  templateUrl: './student-list.html',
  styleUrl: './student-list.css'
})
export class StudentList {

  originalStudents: Student[] = [
    {
      id: 101,
      name: 'Vishnu',
      department: 'CSE',
      email: 'vishnu@example.com',
      marks: 85
    },
    {
      id: 102,
      name: 'Rahul',
      department: 'ECE',
      email: 'rahul@example.com',
      marks: 90
    },
    {
      id: 103,
      name: 'Priya',
      department: 'AIML',
      email: 'priya@example.com',
      marks: 92
    },
    {
      id: 104,
      name: 'Sneha',
      department: 'IT',
      email: 'sneha@example.com',
      marks: 88
    },
    {
      id: 105,
      name: 'Arjun',
      department: 'CSE',
      email: 'arjun@example.com',
      marks: 95
    }
  ];

  students: Student[] = [...this.originalStudents];

  selectedStudent: Student | null = null;

  message: string = '';

  onStudentSelected(student: Student): void {
    this.selectedStudent = student;
    this.message = student.name + ' selected successfully!';
  }

  onStudentDeleted(id: number): void {
    const student = this.students.find(s => s.id === id);

    if (!student) {
      return;
    }

    this.students = this.students.filter(s => s.id !== id);

    if (this.selectedStudent?.id === id) {
      this.selectedStudent = null;
    }

    this.message = student.name + ' removed successfully!';
  }

  resetStudents(): void {
    this.students = [...this.originalStudents];
    this.selectedStudent = null;
    this.message = 'Student records restored.';
  }
}