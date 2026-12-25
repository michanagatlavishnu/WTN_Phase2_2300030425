import { useState, useEffect } from 'react';

function EffectLifecycle() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('useEffect: Component Mounted');

    return () => {
      console.log('useEffect: Component Unmounted');
    };
  }, []);

  useEffect(() => {
    console.log('useEffect: Count value:', count);
  }, [count]);

  return (
    <div className="lifecycle-content">
      <h3>Functional Component Lifecycle</h3>

      <h1 className="count">{count}</h1>

      <button onClick={() => setCount(prev => prev + 1)}>
        Update Component
      </button>

      <p>Open browser console to view useEffect logs.</p>
    </div>
  );
}

export default EffectLifecycle;