import { useState } from 'react';

function StudentSearch() {
  const [search, setSearch] = useState('');

  const students = [
    { id: 101, name: 'Vishnu', department: 'CSE' },
    { id: 102, name: 'Rahul', department: 'ECE' },
    { id: 103, name: 'Priya', department: 'AIML' },
    { id: 104, name: 'Sneha', department: 'IT' },
    { id: 105, name: 'Arjun', department: 'CSE' }
  ];

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(
      search.trim().toLowerCase()
    )
  );

  return (
    <section className="card">
      <h2>Exercise 4 - Student Search</h2>

      <input
        type="text"
        aria-label="Search student name"
        placeholder="Search student name..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="search-results">
        {filteredStudents.length > 0 ? (
          filteredStudents.map(student => (
            <div className="student-row" key={student.id}>
              <strong>{student.name}</strong>
              <p>ID: {student.id}</p>
              <p>Department: {student.department}</p>
            </div>
          ))
        ) : (
          <p className="fail">No students found.</p>
        )}
      </div>
    </section>
  );
}

export default StudentSearch;