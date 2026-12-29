function StudentCard({ studentId, studentName, department, marks }) {
  return (
    <section className="card">
      <h2>Exercise 1 - Student Card</h2>

      <h3>{studentName}</h3>
      <p>Student ID: {studentId}</p>
      <p>Department: {department}</p>
      <p>Marks: {marks}</p>
    </section>
  );
}

export default StudentCard;