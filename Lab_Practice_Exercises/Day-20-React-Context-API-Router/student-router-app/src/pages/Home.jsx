import { Link } from 'react-router-dom';

function Home() {
  return (
    <section className="card">
      <h1>Welcome to Student Management System</h1>

      <p>
        Manage students and courses using React Router
        and Context API.
      </p>

      <div className="home-grid">
        <div className="feature">
          <h2>Students</h2>
          <p>View registered student information.</p>
          <Link className="btn" to="/students">
            View Students
          </Link>
        </div>

        <div className="feature">
          <h2>Courses</h2>
          <p>Explore available courses.</p>
          <Link className="btn" to="/courses">
            View Courses
          </Link>
        </div>

        <div className="feature">
          <h2>Dashboard</h2>
          <p>Access the protected student dashboard.</p>
          <Link className="btn" to="/dashboard">
            Open Dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Home;