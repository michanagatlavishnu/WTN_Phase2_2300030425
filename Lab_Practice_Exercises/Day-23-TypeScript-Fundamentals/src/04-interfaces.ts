export {};

interface StudentDetails {

    studentId: number;
    studentName: string;
    department: string;
    email: string;
    marks: number;

    displayDetails(): void;
}

class Student implements StudentDetails {

    constructor(
        public studentId: number,
        public studentName: string,
        public department: string,
        public email: string,
        public marks: number
    ) {}

    displayDetails(): void {

        console.log("Student ID:", this.studentId);
        console.log("Student Name:", this.studentName);
        console.log("Department:", this.department);
        console.log("Email:", this.email);
        console.log("Marks:", this.marks);
    }
}

const student = new Student(
    102,
    "Rahul",
    "ECE",
    "rahul@example.com",
    90
);

console.log("===== Interface Example =====");

student.displayDetails();