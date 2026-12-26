import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleSubmit(event) {
    event.preventDefault();

    if (
      username.trim().toLowerCase() === 'vishnu' &&
      password === 'student123'
    ) {
      login('Vishnu');
      navigate('/dashboard', { replace: true });
    } else {
      setError('Invalid username or password');
    }
  }

  return (
    <section className="card login-card">
      <h1>Student Login</h1>

      {location.state?.message && (
        <p className="warning">
          {location.state.message}
        </p>
      )}

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Username</label>

        <input
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
        />

        <label>Password</label>

        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />

        <button type="submit">Login</button>
      </form>

      <div className="demo-info">
        <p>Demo Username: vishnu</p>
        <p>Demo Password: student123</p>
      </div>
    </section>
  );
}

export default Login;