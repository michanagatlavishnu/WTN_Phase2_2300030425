import { useState } from 'react';

function EventHandling() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  function handleClick() {
    setMessage('Button clicked successfully!');
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) {
      setMessage('Please enter student name.');
      return;
    }

    setMessage(`Welcome, ${name}!`);
  }

  return (
    <section className="card">
      <h2>Exercise 1 - Event Handling</h2>

      <form onSubmit={handleSubmit}>
        <label>Student Name</label>

        <input
          type="text"
          placeholder="Enter student name"
          value={name}
          onChange={e => setName(e.target.value)}
        />

        <p>Entered Name: {name}</p>

        <button type="submit">Submit</button>

        <button type="button" onClick={handleClick}>
          Click Me
        </button>
      </form>

      <p className="message">{message}</p>
    </section>
  );
}

export default EventHandling;