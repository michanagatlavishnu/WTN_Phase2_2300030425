import StudentCard from './components/StudentCard';
import Counter from './components/Counter';
import MarksCalculator from './components/MarksCalculator';
import StudentSearch from './components/StudentSearch';
import './App.css';

function App() {
  return (
    <div className="app">
      <header>
        <h1>React Props and State</h1>
        <p>Wipro TalentNext - Day 16</p>
      </header>

      <main className="dashboard">
        <StudentCard
          studentId={101}
          studentName="Michanagatla Vishnu"
          department="CSE"
          marks={85}
        />

        <Counter />

        <MarksCalculator />

        <StudentSearch />
      </main>

      <footer>
        <p>Developed by Michanagatla Vishnu</p>
        <p>React JS - Props and State</p>
      </footer>
    </div>
  );
}

export default App;