import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  return (
    <section className="card">
      <h1>Welcome to Student Management System</h1>

      <p>
        Wipro TalentNext - Day 21
      </p>

      <p>
        Learn Nested Routing, Dynamic Routing,
        Programmatic Navigation and Node.js.
      </p>

      <button onClick={() => navigate('/students')}>
        View Students
      </button>
    </section>
  );
}

export default Home;