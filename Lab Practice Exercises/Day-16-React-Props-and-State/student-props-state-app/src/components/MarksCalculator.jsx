import { useState } from 'react';

function MarksCalculator() {
  const [marks, setMarks] = useState(['', '', '']);

  function handleChange(index, value) {
    setMarks(previous =>
      previous.map((mark, i) =>
        i === index ? value : mark
      )
    );
  }

  const isValid = marks.every(
    mark =>
      mark.trim() !== '' &&
      Number.isFinite(Number(mark)) &&
      Number(mark) >= 0 &&
      Number(mark) <= 100
  );

  const total = marks.reduce(
    (sum, mark) => sum + Number(mark), 0
  );

  const average = total / marks.length;

  const passed = marks.every(
    mark => Number(mark) >= 35
  );

  return (
    <section className="card">
      <h2>Exercise 3 - Marks Calculator</h2>

      {marks.map((mark, index) => (
        <div className="input-group" key={index}>
          <label htmlFor={`subject-${index}`}>
            Subject {index + 1}
          </label>

          <input
            id={`subject-${index}`}
            type="number"
            min="0"
            max="100"
            value={mark}
            placeholder="Enter marks"
            onChange={e =>
              handleChange(index, e.target.value)
            }
          />
        </div>
      ))}

      {isValid ? (
        <div className="result">
          <p>Total Marks: {total} / 300</p>
          <p>Average: {average.toFixed(2)}%</p>

          <p className={passed ? 'pass' : 'fail'}>
            Result: {passed ? 'PASS' : 'FAIL'}
          </p>
        </div>
      ) : (
        <p className="fail">
          Enter all marks between 0 and 100.
        </p>
      )}
    </section>
  );
}

export default MarksCalculator;