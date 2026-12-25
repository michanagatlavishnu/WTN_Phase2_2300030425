function StudentDetails({ student }) {
  return (
    <div>
      <p>Student ID: {student.id}</p>
      <p>Department: {student.department}</p>
      <p className="marks">Marks: {student.marks}</p>
    </div>
  );
}

export default StudentDetails;