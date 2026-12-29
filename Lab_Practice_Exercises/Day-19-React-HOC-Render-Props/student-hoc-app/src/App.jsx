import { useState } from 'react';
import StudentList from './components/StudentList';
import CourseList from './components/CourseList';
import RenderProps from './components/RenderProps';
import Comparison from './components/Comparison';
import withLogger from './hoc/withLogger';
import './App.css';

const StudentListWithLogger = withLogger(StudentList);
const CourseListWithLogger = withLogger(CourseList);

function App() {
  const [showLists, setShowLists] = useState(true);

  return (
    <div className="app">
      <header>
        <h1>Higher Order Components and Render Props</h1>
        <p>Wipro TalentNext - Day 19</p>
      </header>

      <main>
        <section className="card">
          <h2>Exercise 1 - Higher Order Component</h2>

          <p>
            withLogger adds lifecycle logging to components.
          </p>

          <button onClick={() => setShowLists(prev => !prev)}>
            {showLists ? 'Hide Components' : 'Show Components'}
          </button>

          <p>Open browser console to view HOC logs.</p>
        </section>

        <h2 className="section-title">
          Exercise 2 - Components Wrapped with HOC
        </h2>

        {showLists && (
          <div className="dashboard">
            <StudentListWithLogger />
            <CourseListWithLogger />
          </div>
        )}

        <section className="card">
          <h2>Exercise 3 - Render Props</h2>

          <RenderProps
            render={({ count, increase, decrease, reset }) => (
              <div className="counter">
                <h1>{count}</h1>

                <button onClick={decrease}>Decrease</button>
                <button onClick={reset}>Reset</button>
                <button onClick={increase}>Increase</button>
              </div>
            )}
          />
        </section>

        <h2 className="section-title">
          Exercise 4 - Component Comparison
        </h2>

        <Comparison />
      </main>

      <footer>
        <p>Developed by Michanagatla Vishnu</p>
        <p>React JS - HOC and Render Props</p>
      </footer>
    </div>
  );
}

export default App;