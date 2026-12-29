import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-student',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './student.html',
  styleUrl: './student.css'
})
export class Student {
  studentId: number = 101;
  studentName: string = 'Michanagatla Vishnu';
  department: string = 'CSE';
  email: string = 'vishnu@example.com';
  marks: number | null = 85;
  showProfile: boolean = true;
  message: string = '';
  get isValid(): boolean {
    return this.studentName.trim() !== '' &&
           /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email) &&
           this.marks !== null &&
           Number.isFinite(this.marks) &&
           this.marks >= 0 &&
           this.marks <= 100;
  }
  get result(): string {
    if (this.marks === null ||
        !Number.isFinite(this.marks) ||
        this.marks < 0 ||
        this.marks > 100) {
      return 'Invalid Marks';
    }
    return this.marks >= 35 ? 'PASS' : 'FAIL';
  }
  updateProfile(): void {
    if (this.isValid) {
      this.message = 'Student profile updated successfully!';
    }
  }
  toggleProfile(): void {
    this.showProfile = !this.showProfile;
  }
  clearMessage(): void {
    this.message = '';
  }
  resetProfile(): void {
    this.studentName = 'Michanagatla Vishnu';
    this.department = 'CSE';
    this.email = 'vishnu@example.com';
    this.marks = 85;
    this.showProfile = true;
    this.message = '';
  }
}