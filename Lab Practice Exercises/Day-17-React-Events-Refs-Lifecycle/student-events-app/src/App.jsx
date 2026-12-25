import { useState } from 'react';
import EventHandling from './components/EventHandling';
import RefExample from './components/RefExample';
import ClassLifecycle from './components/ClassLifecycle';
import EffectLifecycle from './components/EffectLifecycle';
import './App.css';

function App() {
  const [showClass, setShowClass] = useState(true);
  const [showEffect, setShowEffect] = useState(true);

  return (
    <div className="app">
      <header>
        <h1>React Events, Refs and Lifecycle</h1>
        <p>Wipro TalentNext - Day 17</p>
      </header>

      <main className="dashboard">
        <EventHandling />

        <RefExample />

        <section className="card">
          <h2>Exercise 3 - Class Lifecycle</h2>

          <button onClick={() => setShowClass(prev => !prev)}>
            {showClass ? 'Unmount' : 'Mount'} Component
          </button>

          {showClass && <ClassLifecycle />}
        </section>

        <section className="card">
          <h2>Exercise 4 - useEffect Lifecycle</h2>

          <button onClick={() => setShowEffect(prev => !prev)}>
            {showEffect ? 'Unmount' : 'Mount'} Component
          </button>

          {showEffect && <EffectLifecycle />}
        </section>
      </main>

      <footer>
        <p>Developed by Michanagatla Vishnu</p>
        <p>React JS - Events, Refs and Lifecycle</p>
      </footer>
    </div>
  );
}

export default App;