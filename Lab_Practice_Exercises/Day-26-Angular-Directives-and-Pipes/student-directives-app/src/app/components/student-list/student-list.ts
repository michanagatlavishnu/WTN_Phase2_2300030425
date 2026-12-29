import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-list.html',
  styleUrl: './student-list.css'
})
export class StudentList {

  students = [
    { id: 101, name: 'Vishnu', department: 'CSE', marks: 85 },
    { id: 102, name: 'Rahul', department: 'ECE', marks: 90 },
    { id: 103, name: 'Priya', department: 'AIML', marks: 92 },
    { id: 104, name: 'Sneha', department: 'IT', marks: 30 },
    { id: 105, name: 'Arjun', department: 'CSE', marks: 95 }
  ];

  departments = ['All', 'CSE', 'ECE', 'AIML', 'IT'];

  selectedDepartment = 'All';
  showStudents = true;

  get filteredStudents() {
    return this.selectedDepartment === 'All'
      ? this.students
      : this.students.filter(
          student => student.department === this.selectedDepartment
        );
  }

  get totalStudents(): number {
    return this.students.length;
  }

  get passedStudents(): number {
    return this.students.filter(s => s.marks >= 35).length;
  }

  get failedStudents(): number {
    return this.students.filter(s => s.marks < 35).length;
  }

  toggleStudents(): void {
    this.showStudents = !this.showStudents;
  }

  resetFilter(): void {
    this.selectedDepartment = 'All';
    this.showStudents = true;
  }
}