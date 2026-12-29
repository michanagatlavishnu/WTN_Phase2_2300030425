import {
  Component,
  Input,
  OnChanges,
  OnInit,
  DoCheck,
  AfterContentInit,
  AfterContentChecked,
  AfterViewInit,
  AfterViewChecked,
  OnDestroy,
  SimpleChanges
} from '@angular/core';

@Component({
  selector: 'app-student-details',
  standalone: true,
  templateUrl: './student-details.html',
  styleUrl: './student-details.css'
})
export class StudentDetails implements
  OnChanges,
  OnInit,
  DoCheck,
  AfterContentInit,
  AfterContentChecked,
  AfterViewInit,
  AfterViewChecked,
  OnDestroy {

  @Input() studentName = '';
  @Input() marks = 0;
  @Input() logEvent!: (message: string) => void;

  studentId = 101;
  department = '';

  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    console.log('Constructor: Component created');
  }

  private log(message: string): void {
    console.log(message);

    if (this.logEvent) {
      this.logEvent(message);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['studentName'] || changes['marks']) {
      this.log('ngOnChanges: Student input changed');
    }
  }

  ngOnInit(): void {
    this.department = 'CSE';

    this.log('ngOnInit: Student details initialized');

    this.timer = setInterval(() => {
      console.log('Student component is active');
    }, 10000);
  }

  ngDoCheck(): void {
    this.log('ngDoCheck: Checking changes');
  }

  ngAfterContentInit(): void {
    this.log('ngAfterContentInit: Content initialized');
  }

  ngAfterContentChecked(): void {
    this.log('ngAfterContentChecked: Content checked');
  }

  ngAfterViewInit(): void {
    this.log('ngAfterViewInit: View initialized');
  }

  ngAfterViewChecked(): void {
    this.log('ngAfterViewChecked: View checked');
  }

  ngOnDestroy(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }

    this.log('ngOnDestroy: Component destroyed and timer cleared');
  }
}