import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pipes-demo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pipes-demo.html',
  styleUrl: './pipes-demo.css'
})
export class PipesDemo {

  studentName = 'Vishnu';
  today = new Date();
  courseFee = 15000;
  marks = 85.756;
  percentage = 0.85;

  student = {
    id: 101,
    name: 'Vishnu',
    department: 'CSE'
  };
}