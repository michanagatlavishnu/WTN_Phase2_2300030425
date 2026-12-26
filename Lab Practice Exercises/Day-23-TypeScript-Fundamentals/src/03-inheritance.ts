export {};

// Parent class
class Person {

    constructor(
        public name: string,
        public email: string
    ) {}

    displayPerson(): void {
        console.log("Name:", this.name);
        console.log("Email:", this.email);
    }
}

// Child class
class Student extends Person {

    constructor(
        name: string,
        email: string,
        public studentId: number,
        public department: string,
        public marks: number
    ) {
        super(name, email);
    }

    displayStudent(): void {
        this.displayPerson();

        console.log("Student ID:", this.studentId);
        console.log("Department:", this.department);
        console.log("Marks:", this.marks);
    }
}

const student = new Student(
    "Vishnu",
    "vishnu@example.com",
    101,
    "CSE",
    85
);

console.log("===== Inheritance Example =====");

student.displayStudent();