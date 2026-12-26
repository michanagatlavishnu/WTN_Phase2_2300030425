function Courses() {
  const courses = [
    { id: 1, name: 'Java Programming', duration: '3 Months' },
    { id: 2, name: 'React JS', duration: '2 Months' },
    { id: 3, name: 'MySQL Database', duration: '1 Month' },
    { id: 4, name: 'Spring Boot', duration: '3 Months' }
  ];

  return (
    <section className="card">
      <h1>Available Courses</h1>

      <div className="course-grid">
        {courses.map(course => (
          <div className="feature" key={course.id}>
            <h2>{course.name}</h2>
            <p>Course ID: {course.id}</p>
            <p>Duration: {course.duration}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Courses;