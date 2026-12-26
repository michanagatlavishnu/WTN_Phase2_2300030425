import { useParams, useNavigate } from 'react-router-dom';

function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const students = [
    {
      id: 101,
      name: 'Vishnu',
      department: 'CSE',
      email: 'vishnu@example.com',
      marks: 85
    },
    {
      id: 102,
      name: 'Rahul',
      department: 'ECE',
      email: 'rahul@example.com',
      marks: 90
    },
    {
      id: 103,
      name: 'Priya',
      department: 'AIML',
      email: 'priya@example.com',
      marks: 92
    },
    {
      id: 104,
      name: 'Sneha',
      department: 'IT',
      email: 'sneha@example.com',
      marks: 88
    },
    {
      id: 105,
      name: 'Arjun',
      department: 'CSE',
      email: 'arjun@example.com',
      marks: 95
    }
  ];

  const student = students.find(
    item => item.id === Number(id)
  );

  if (!student) {
    return (
      <div>
        <h2 className="error">Student Not Found</h2>

        <button onClick={() => navigate('/students')}>
          Back to Students
        </button>
      </div>
    );
  }

  return (
    <div className="details">
      <h2>Student Details</h2>

      <p><strong>Student ID:</strong> {student.id}</p>

      <p><strong>Name:</strong> {student.name}</p>

      <p>
        <strong>Department:</strong> {student.department}
      </p>

      <p><strong>Email:</strong> {student.email}</p>

      <p><strong>Marks:</strong> {student.marks}</p>

      <button onClick={() => navigate('/students')}>
        Back to Students
      </button>

      <button onClick={() => navigate('/')}>
        Go to Home
      </button>
    </div>
  );
}

export default StudentDetails;