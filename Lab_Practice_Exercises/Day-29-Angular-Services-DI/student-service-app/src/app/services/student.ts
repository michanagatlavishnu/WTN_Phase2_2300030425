import { Injectable, signal } from '@angular/core';
import { Student } from '../models/student';
@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private studentRecords = signal<Student[]>([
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
  ]);
  readonly students = this.studentRecords.asReadonly();
  private nextId = 106;
  selectedStudent = signal<Student | null>(null);
  message = signal('');
  getStudents(): Student[] {
    return this.students();
  }
  getStudentById(id: number): Student | undefined {
    return this.students().find(student => student.id === id);
  }
  addStudent(student: Omit<Student, 'id'>): void {
    const newStudent: Student = {
      ...student,
      id: this.nextId++
    };
    this.studentRecords.update(records => [
      ...records,
      newStudent
    ]);
    this.message.set('Student registered successfully!');
  }
  updateStudent(student: Student): void {
    this.studentRecords.update(records =>
      records.map(record =>
        record.id === student.id ? student : record
      )
    );
    this.selectedStudent.set(null);
    this.message.set('Student updated successfully!');
  }
  deleteStudent(id: number): void {
    const student = this.getStudentById(id);
    if (!student) {
      return;
    }
    this.studentRecords.update(records =>
      records.filter(record => record.id !== id)
    );
    if (this.selectedStudent()?.id === id) {
      this.selectedStudent.set(null);
    }
    this.message.set(student.name + ' deleted successfully!');
  }
  selectStudent(student: Student): void {
    this.selectedStudent.set(student);
    this.message.set('');
  }
  clearSelection(): void {
    this.selectedStudent.set(null);
  }
}