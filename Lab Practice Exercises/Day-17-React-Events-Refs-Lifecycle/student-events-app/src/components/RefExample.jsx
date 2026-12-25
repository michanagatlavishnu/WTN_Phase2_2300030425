import { useRef, useState } from 'react';

function RefExample() {
  const inputRef = useRef(null);
  const textRef = useRef(null);
  const [value, setValue] = useState('');

  function focusInput() {
    inputRef.current.focus();
  }

  function readValue() {
    setValue(inputRef.current.value);
  }

  function changeColor() {
    textRef.current.style.color = 'green';
  }

  return (
    <section className="card">
      <h2>Exercise 2 - useRef</h2>

      <input
        type="text"
        ref={inputRef}
        placeholder="Enter student name"
      />

      <div className="buttons">
        <button onClick={focusInput}>
          Focus Input
        </button>

        <button onClick={readValue}>
          Read Value
        </button>

        <button onClick={changeColor}>
          Change Color
        </button>
      </div>

      <p ref={textRef}>
        React DOM Element Example
      </p>

      <p className="message">
        Input Value: {value}
      </p>
    </section>
  );
}

export default RefExample;