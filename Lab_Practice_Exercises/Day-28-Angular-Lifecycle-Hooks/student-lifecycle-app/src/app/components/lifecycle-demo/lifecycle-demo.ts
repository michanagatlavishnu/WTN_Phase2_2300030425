import { Component, signal } from '@angular/core';
import { StudentDetails } from '../student-details/student-details';

@Component({
  selector: 'app-lifecycle-demo',
  standalone: true,
  imports: [StudentDetails],
  templateUrl: './lifecycle-demo.html',
  styleUrl: './lifecycle-demo.css'
})
export class LifecycleDemo {

  studentName = 'Vishnu';
  marks = 85;
  showComponent = true;

  logs = signal<string[]>([]);

  private recordedEvents = new Set<string>();

  recordLog = (message: string): void => {

    // Avoid repeated change-detection log updates.
    if (this.recordedEvents.has(message)) {
      return;
    }

    this.recordedEvents.add(message);

    // Defer UI updates until the current check finishes.
    queueMicrotask(() => {
      this.logs.update(old => [...old, message]);
    });
  };

  updateStudent(): void {
    this.recordedEvents.clear();

    if (this.studentName === 'Vishnu') {
      this.studentName = 'Rahul';
      this.marks = 95;
    } else {
      this.studentName = 'Vishnu';
      this.marks = 85;
    }
  }

  toggleComponent(): void {
    this.recordedEvents.clear();
    this.showComponent = !this.showComponent;
  }

  clearLogs(): void {
    this.logs.set([]);
  }
}