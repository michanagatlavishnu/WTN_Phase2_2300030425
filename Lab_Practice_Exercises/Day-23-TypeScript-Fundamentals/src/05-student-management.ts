export {};

class Student {

    constructor(
        public studentId: number,
        public studentName: string,
        public department: string,
        public email: string,
        public marks: number
    ) {}

    getResult(): string {
        return this.marks >= 35 ? "PASS" : "FAIL";
    }
}

// Array of Student objects
const students: Student[] = [

    new Student(
        101, "Vishnu", "CSE",
        "vishnu@example.com", 85
    ),

    new Student(
        102, "Rahul", "ECE",
        "rahul@example.com", 90
    ),

    new Student(
        103, "Priya", "AIML",
        "priya@example.com", 92
    ),

    new Student(
        104, "Sneha", "IT",
        "sneha@example.com", 88
    ),

    new Student(
        105, "Arjun", "CSE",
        "arjun@example.com", 95
    )
];

console.log("===== Student Management System =====");

// Display all students
console.log("\nAll Student Records:");

console.table(
    students.map(student => ({
        ID: student.studentId,
        Name: student.studentName,
        Department: student.department,
        Marks: student.marks,
        Result: student.getResult()
    }))
);

// Search student
const searchedStudent = students.find(
    student => student.studentId === 101
);

console.log("\nSearch Student ID: 101");
console.log(searchedStudent);

// Filter by department
const cseStudents = students.filter(
    student => student.department === "CSE"
);

console.log("\nCSE Department Students:");
console.table(cseStudents);

// Calculate average marks
const averageMarks = students.reduce(
    (total, student) => total + student.marks,
    0
) / students.length;

// Find highest marks
const topper = students.reduce(
    (highest, student) =>
        student.marks > highest.marks
            ? student
            : highest
);

console.log("\n===== Student Summary =====");

console.log("Total Students:", students.length);
console.log("Average Marks:", averageMarks);
console.log("Highest Marks:", topper.marks);
console.log("Topper:", topper.studentName);

console.log("\nAll exercises completed successfully!");