function CourseList() {
  const courses = [
    { id: 1, name: 'Java', duration: '3 Months' },
    { id: 2, name: 'React JS', duration: '2 Months' },
    { id: 3, name: 'MySQL', duration: '1 Month' }
  ];

  return (
    <section className="card">
      <h2>Course List</h2>

      {courses.map(course => (
        <div className="list-item" key={course.id}>
          <h3>{course.name}</h3>
          <p>Course ID: {course.id}</p>
          <p>Duration: {course.duration}</p>
        </div>
      ))}
    </section>
  );
}

export default CourseList;