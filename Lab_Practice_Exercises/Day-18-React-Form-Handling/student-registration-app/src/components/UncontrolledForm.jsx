import { useRef, useState } from 'react';

function UncontrolledForm({ onRegister }) {
  const nameRef = useRef(null);
  const rollRef = useRef(null);
  const emailRef = useRef(null);
  const departmentRef = useRef(null);
  const genderRef = useRef(null);

  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    const student = {
      studentName: nameRef.current.value.trim(),
      rollNumber: rollRef.current.value.trim(),
      email: emailRef.current.value.trim(),
      department: departmentRef.current.value,
      gender: genderRef.current.value
    };

    if (Object.values(student).some(value => !value)) {
      setError('All fields are required');
      return;
    }

    if (!/^[a-zA-Z0-9]+$/.test(student.rollNumber)) {
      setError('Enter a valid roll number');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
      setError('Enter a valid email address');
      return;
    }

    setError('');
    onRegister(student);
  }

  return (
    <section className="card">
      <h2>Uncontrolled Registration Form</h2>

      <form onSubmit={handleSubmit} noValidate>
        <div className="input-group">
          <label htmlFor="u-name">Student Name</label>
          <input
            id="u-name"
            type="text"
            ref={nameRef}
            placeholder="Enter student name"
          />
        </div>

        <div className="input-group">
          <label htmlFor="u-roll">Roll Number</label>
          <input
            id="u-roll"
            type="text"
            ref={rollRef}
            placeholder="Enter roll number"
          />
        </div>

        <div className="input-group">
          <label htmlFor="u-email">Email</label>
          <input
            id="u-email"
            type="email"
            ref={emailRef}
            placeholder="Enter email"
          />
        </div>

        <div className="input-group">
          <label htmlFor="u-dept">Department</label>
          <select id="u-dept" ref={departmentRef}>
            <option value="">Select Department</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="AIML">AIML</option>
            <option value="IT">IT</option>
            <option value="EEE">EEE</option>
            <option value="Mechanical">Mechanical</option>
          </select>
        </div>

        <div className="input-group">
          <label htmlFor="u-gender">Gender</label>
          <select id="u-gender" ref={genderRef}>
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {error && <p className="error">{error}</p>}

        <button type="submit">Register Student</button>

        <button
          type="reset"
          className="reset"
          onClick={() => setError('')}
        >
          Reset
        </button>
      </form>
    </section>
  );
}

export default UncontrolledForm;