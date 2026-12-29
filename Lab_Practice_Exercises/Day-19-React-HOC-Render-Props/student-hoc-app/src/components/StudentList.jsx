function StudentList() {
  const students = [
    { id: 101, name: 'Vishnu', department: 'CSE' },
    { id: 102, name: 'Rahul', department: 'ECE' },
    { id: 103, name: 'Priya', department: 'AIML' }
  ];

  return (
    <section className="card">
      <h2>Student List</h2>

      {students.map(student => (
        <div className="list-item" key={student.id}>
          <h3>{student.name}</h3>
          <p>Student ID: {student.id}</p>
          <p>Department: {student.department}</p>
        </div>
      ))}
    </section>
  );
}

export default StudentList;