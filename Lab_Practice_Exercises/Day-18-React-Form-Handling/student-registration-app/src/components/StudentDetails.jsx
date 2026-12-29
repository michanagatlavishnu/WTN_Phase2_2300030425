function StudentDetails({ student }) {
  return (
    <section className="card details">
      <h2>Submitted Student Details</h2>

      {!student ? (
        <p>No student registered yet.</p>
      ) : (
        <>
          <p className="success">
            Student registered successfully!
          </p>

          <table>
            <tbody>
              <tr>
                <th>Student Name</th>
                <td>{student.studentName}</td>
              </tr>

              <tr>
                <th>Roll Number</th>
                <td>{student.rollNumber}</td>
              </tr>

              <tr>
                <th>Email</th>
                <td>{student.email}</td>
              </tr>

              <tr>
                <th>Department</th>
                <td>{student.department}</td>
              </tr>

              <tr>
                <th>Gender</th>
                <td>{student.gender}</td>
              </tr>

              <tr>
                <th>Form Type</th>
                <td>{student.formType}</td>
              </tr>
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

export default StudentDetails;