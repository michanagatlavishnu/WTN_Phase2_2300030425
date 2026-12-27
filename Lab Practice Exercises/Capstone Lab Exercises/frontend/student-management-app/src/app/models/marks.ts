export interface Marks {
  markId?: number;
  studentId: number;
  courseId: number;
  marks: number;
}

export interface MarksDetails extends Marks {
  studentName: string;
  courseName: string;
  result: string;
}