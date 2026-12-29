import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MarksManagement } from './marks-management';

describe('MarksManagement', () => {
  let component: MarksManagement;
  let fixture: ComponentFixture<MarksManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarksManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(MarksManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
