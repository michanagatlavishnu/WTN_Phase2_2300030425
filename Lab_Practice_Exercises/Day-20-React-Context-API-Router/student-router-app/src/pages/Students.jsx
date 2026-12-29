function Students() {
  const students = [
    { id: 101, name: 'Vishnu', department: 'CSE', marks: 85 },
    { id: 102, name: 'Rahul', department: 'ECE', marks: 90 },
    { id: 103, name: 'Priya', department: 'AIML', marks: 92 },
    { id: 104, name: 'Sneha', department: 'IT', marks: 88 },
    { id: 105, name: 'Arjun', department: 'CSE', marks: 95 }
  ];

  return (
    <section className="card">
      <h1>Student List</h1>

      <table>
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Student Name</th>
            <th>Department</th>
            <th>Marks</th>
          </tr>
        </thead>

        <tbody>
          {students.map(student => (
            <tr key={student.id}>
              <td>{student.id}</td>
              <td>{student.name}</td>
              <td>{student.department}</td>
              <td>{student.marks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default Students;