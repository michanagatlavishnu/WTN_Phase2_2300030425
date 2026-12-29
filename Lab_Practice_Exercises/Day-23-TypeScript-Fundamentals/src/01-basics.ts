export {};

console.log("===== TypeScript Fundamentals =====");

// Variables and data types
let studentName: string = "Vishnu";
let studentId: number = 101;
let department: string = "CSE";
let isPassed: boolean = true;

console.log("Student Name:", studentName);
console.log("Student ID:", studentId);
console.log("Department:", department);
console.log("Passed:", isPassed);

// Arrays
let marks: number[] = [85, 90, 95];

console.log("Subject Marks:", marks);

// Function
function calculateTotal(values: number[]): number {
    return values.reduce((total, mark) => total + mark, 0);
}

function calculateAverage(values: number[]): number {
    return calculateTotal(values) / values.length;
}

let total: number = calculateTotal(marks);
let average: number = calculateAverage(marks);

console.log("Total Marks:", total);
console.log("Average Marks:", average);

// Conditions
if (average >= 75) {
    console.log("Grade: Distinction");
} else if (average >= 60) {
    console.log("Grade: First Class");
} else if (average >= 35) {
    console.log("Grade: Pass");
} else {
    console.log("Grade: Fail");
}

// For loop
console.log("\nSubject-wise Marks:");

for (let i = 0; i < marks.length; i++) {
    console.log(`Subject ${i + 1}: ${marks[i]}`);
}

// While loop
console.log("\nWhile Loop:");

let count: number = 1;

while (count <= 5) {
    console.log(count);
    count++;
}

console.log("\nExercise completed successfully!");