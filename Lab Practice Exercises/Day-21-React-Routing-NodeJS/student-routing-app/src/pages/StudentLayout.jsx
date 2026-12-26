import { Outlet, Link } from 'react-router-dom';

function StudentLayout() {
  return (
    <section className="card">
      <h1>Student Management</h1>

      <div className="subnav">
        <Link to="/students">All Students</Link>
      </div>

      <Outlet />
    </section>
  );
}

export default StudentLayout;