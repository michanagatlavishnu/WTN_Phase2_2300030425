import { Link } from 'react-router-dom';

function StudentList() {
  const students = [
    { id: 101, name: 'Vishnu', department: 'CSE' },
    { id: 102, name: 'Rahul', department: 'ECE' },
    { id: 103, name: 'Priya', department: 'AIML' },
    { id: 104, name: 'Sneha', department: 'IT' },
    { id: 105, name: 'Arjun', department: 'CSE' }
  ];

  return (
    <div>
      <h2>Student List</h2>

      <table>
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Name</th>
            <th>Department</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {students.map(student => (
            <tr key={student.id}>
              <td>{student.id}</td>
              <td>{student.name}</td>
              <td>{student.department}</td>

              <td>
                <Link
                  className="btn"
                  to={`/students/${student.id}`}
                >
                  View Details
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StudentList;