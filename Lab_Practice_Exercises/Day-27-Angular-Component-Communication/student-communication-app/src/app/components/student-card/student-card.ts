import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Student } from '../../models/student';

@Component({
  selector: 'app-student-card',
  standalone: true,
  templateUrl: './student-card.html',
  styleUrl: './student-card.css'
})
export class StudentCard {

  @Input({ required: true }) student!: Student;

  @Output() studentSelected = new EventEmitter<Student>();

  @Output() studentDeleted = new EventEmitter<number>();

  selectStudent(): void {
    this.studentSelected.emit(this.student);
  }

  deleteStudent(): void {
    this.studentDeleted.emit(this.student.id);
  }
}