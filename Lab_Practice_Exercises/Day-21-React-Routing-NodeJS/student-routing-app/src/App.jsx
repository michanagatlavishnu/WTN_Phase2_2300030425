import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import StudentLayout from './pages/StudentLayout';
import StudentList from './pages/StudentList';
import StudentDetails from './pages/StudentDetails';
import About from './pages/About';

import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header>
          <h1>Student Management System</h1>
          <p>Wipro TalentNext - Day 21</p>
          <p>Routing Transitions and NodeJS</p>
        </header>

        <Navbar />

        <main>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route
              path="/students"
              element={<StudentLayout />}
            >
              <Route index element={<StudentList />} />

              <Route
                path=":id"
                element={<StudentDetails />}
              />
            </Route>

            <Route path="/about" element={<About />} />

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
          <p>Wipro TalentNext - React and Node.js</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;