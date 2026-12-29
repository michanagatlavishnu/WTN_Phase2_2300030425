function Dashboard({ students }) {

  const totalStudents = students.length;

  const departments = new Set(
    students.map(student => student.department)
  ).size;

  const averageMarks = totalStudents === 0
    ? 0
    : students.reduce(
        (total, student) => total + Number(student.marks),
        0
      ) / totalStudents;

  return (

    <div className="dashboard">

      <div className="stat-card">
        <h3>Total Students</h3>
        <h1>{totalStudents}</h1>
      </div>

      <div className="stat-card">
        <h3>Departments</h3>
        <h1>{departments}</h1>
      </div>

      <div className="stat-card">
        <h3>Average Marks</h3>
        <h1>{averageMarks.toFixed(1)}%</h1>
      </div>

    </div>
  );
}

export default Dashboard;