import StudentCard from './StudentCard';

function StudentList() {
  const students = [
    { id: 101, name: 'Vishnu', department: 'CSE', marks: 85 },
    { id: 102, name: 'Rahul', department: 'ECE', marks: 90 },
    { id: 103, name: 'Priya', department: 'AIML', marks: 92 },
    { id: 104, name: 'Sneha', department: 'IT', marks: 88 },
    { id: 105, name: 'Arjun', department: 'CSE', marks: 95 }
  ];

  return (
    <main>
      <h2>Student List</h2>

      <div className="student-list">
        {students.map((student) => (
          <StudentCard
            key={student.id}
            student={student}
          />
        ))}
      </div>
    </main>
  );
}

export default StudentList;