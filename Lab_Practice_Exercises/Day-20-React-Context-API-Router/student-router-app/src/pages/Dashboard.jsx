import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const { user } = useAuth();

  return (
    <section className="card">
      <h1>Student Dashboard</h1>

      <p className="success">
        Login successful! You have access to the protected dashboard.
      </p>

      <h2>Welcome, {user.username}!</h2>

      <div className="dashboard-grid">
        <div className="stat">
          <h1>5</h1>
          <p>Total Students</p>
        </div>

        <div className="stat">
          <h1>4</h1>
          <p>Available Courses</p>
        </div>

        <div className="stat">
          <h1>90%</h1>
          <p>Average Marks</p>
        </div>
      </div>

      <p>
        Authentication state is managed globally
        using React Context API.
      </p>
    </section>
  );
}

export default Dashboard;