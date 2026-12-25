import { useState } from 'react';
import StudentForm from './components/StudentForm';
import UncontrolledForm from './components/UncontrolledForm';
import StudentDetails from './components/StudentDetails';
import './App.css';

function App() {
  const [student, setStudent] = useState(null);

  return (
    <div className="app">
      <header>
        <h1>Student Registration System</h1>
        <p>Wipro TalentNext - Day 18</p>
        <p>Composable Components and Form Handling</p>
      </header>

      <main>
        <div className="dashboard">
          <StudentForm
            onRegister={data =>
              setStudent({
                ...data,
                formType: 'Controlled Form'
              })
            }
          />

          <UncontrolledForm
            onRegister={data =>
              setStudent({
                ...data,
                formType: 'Uncontrolled Form'
              })
            }
          />
        </div>

        <StudentDetails student={student} />
      </main>

      <footer>
        <p>Developed by Michanagatla Vishnu</p>
        <p>React JS - Form Handling</p>
      </footer>
    </div>
  );
}

export default App;