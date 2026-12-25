import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <section className="card">
      <h2>Exercise 2 - Counter Application</h2>

      <h1 className="count">{count}</h1>

      <div className="buttons">
        <button onClick={() => setCount(count - 1)}>
          Decrease
        </button>

        <button onClick={() => setCount(0)}>
          Reset
        </button>

        <button onClick={() => setCount(count + 1)}>
          Increase
        </button>
      </div>
    </section>
  );
}

export default Counter;