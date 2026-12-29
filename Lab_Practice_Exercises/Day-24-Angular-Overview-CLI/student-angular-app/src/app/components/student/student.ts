import { Component } from '@angular/core';

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [],
  templateUrl: './student.html',
  styleUrl: './student.css'
})
export class Student {

  studentId: number = 101;
  studentName: string = 'Michanagatla Vishnu';
  department: string = 'CSE';
  email: string = 'vishnu@example.com';
  marks: number = 85;
  result: string = 'PASS';

}