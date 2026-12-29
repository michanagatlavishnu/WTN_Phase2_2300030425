export {};

class Student {

    studentId: number;
    studentName: string;
    department: string;
    email: string;
    marks: number;

    constructor(
        studentId: number,
        studentName: string,
        department: string,
        email: string,
        marks: number
    ) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.department = department;
        this.email = email;
        this.marks = marks;
    }

    displayDetails(): void {
        console.log("Student ID:", this.studentId);
        console.log("Student Name:", this.studentName);
        console.log("Department:", this.department);
        console.log("Email:", this.email);
        console.log("Marks:", this.marks);
        console.log("Result:", this.getResult());
    }

    getResult(): string {
        return this.marks >= 35 ? "PASS" : "FAIL";
    }
}

const student = new Student(
    101,
    "Michanagatla Vishnu",
    "CSE",
    "vishnu@example.com",
    85
);

console.log("===== Student Class Example =====");

student.displayDetails();