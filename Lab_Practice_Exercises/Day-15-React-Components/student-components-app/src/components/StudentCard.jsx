import StudentDetails from './StudentDetails';

function StudentCard({ student }) {
  return (
    <div className="student-card">
      <h2>{student.name}</h2>
      <StudentDetails student={student} />
    </div>
  );
}

export default StudentCard;