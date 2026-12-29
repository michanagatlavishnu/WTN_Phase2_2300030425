import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Students from './pages/Students';
import Courses from './pages/Courses';
import About from './pages/About';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './routes/ProtectedRoute';

import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app">
          <header>
            <h1>Student Management System</h1>
            <p>Wipro TalentNext - Day 20</p>
            <p>Context API and React Router</p>
          </header>

          <Navbar />

          <main>
            <Routes>
              <Route path="/" element={<Home />} />

              <Route
                path="/students"
                element={<Students />}
              />

              <Route
                path="/courses"
                element={<Courses />}
              />

              <Route
                path="/about"
                element={<About />}
              />

              <Route
                path="/login"
                element={<Login />}
              />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="*"
                element={
                  <section className="card">
                    <h1>404 - Page Not Found</h1>
                  </section>
                }
              />
            </Routes>
          </main>

          <footer>
            <p>Developed by Michanagatla Vishnu</p>
            <p>Wipro TalentNext - React JS</p>
          </footer>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;