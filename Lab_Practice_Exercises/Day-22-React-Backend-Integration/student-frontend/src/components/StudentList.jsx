function StudentList({
  students,
  search,
  setSearch,
  onEdit,
  onDelete,
  loading,
  busy
}) {

  const filteredStudents = students.filter(
    student =>
      student.studentName
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <section className="card">

      <h2>Student List</h2>

      <input
        className="search-input"
        type="text"
        placeholder="Search student by name..."
        value={search}
        onChange={event =>
          setSearch(event.target.value)
        }
      />

      {loading ? (

        <p className="loading">
          Loading student records...
        </p>

      ) : filteredStudents.length === 0 ? (

        <p className="empty">
          No student records found.
        </p>

      ) : (

        <div className="table-wrapper">

          <table>

            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Marks</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredStudents.map(student => (

                <tr key={student.studentId}>

                  <td>{student.studentId}</td>
                  <td>{student.studentName}</td>
                  <td>{student.email}</td>
                  <td>{student.department}</td>
                  <td>{student.marks}</td>

                  <td>

                    <button
                      className="edit-btn"
                      onClick={() => onEdit(student)}
                      disabled={busy}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() =>
                        onDelete(student.studentId)
                      }
                      disabled={busy}
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </section>
  );
}

export default StudentList;