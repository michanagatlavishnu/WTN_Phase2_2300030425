import { useState } from 'react';
import FormInput from './FormInput';

const initialValues = {
  studentName: '',
  rollNumber: '',
  email: '',
  department: '',
  gender: ''
};

function StudentForm({ onRegister }) {
  const [student, setStudent] = useState(initialValues);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;

    setStudent(prev => ({
      ...prev,
      [name]: value
    }));

    setErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  }

  function validate() {
    const newErrors = {};

    if (!student.studentName.trim()) {
      newErrors.studentName = 'Student name is required';
    }

    if (!student.rollNumber.trim()) {
      newErrors.rollNumber = 'Roll number is required';
    } else if (!/^[a-zA-Z0-9]+$/.test(student.rollNumber)) {
      newErrors.rollNumber = 'Enter a valid roll number';
    }

    if (!student.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!student.department) {
      newErrors.department = 'Select a department';
    }

    if (!student.gender) {
      newErrors.gender = 'Select gender';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (validate()) {
      onRegister({ ...student });
    }
  }

  function handleReset() {
    setStudent(initialValues);
    setErrors({});
  }

  return (
    <section className="card">
      <h2>Controlled Registration Form</h2>

      <form onSubmit={handleSubmit} noValidate>
        <FormInput
          label="Student Name"
          name="studentName"
          value={student.studentName}
          onChange={handleChange}
          error={errors.studentName}
        />

        <FormInput
          label="Roll Number"
          name="rollNumber"
          value={student.rollNumber}
          onChange={handleChange}
          error={errors.rollNumber}
        />

        <FormInput
          label="Email"
          name="email"
          type="email"
          value={student.email}
          onChange={handleChange}
          error={errors.email}
        />

        <div className="input-group">
          <label htmlFor="department">Department</label>

          <select
            id="department"
            name="department"
            value={student.department}
            onChange={handleChange}
          >
            <option value="">Select Department</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="AIML">AIML</option>
            <option value="IT">IT</option>
            <option value="EEE">EEE</option>
            <option value="Mechanical">Mechanical</option>
          </select>

          {errors.department && (
            <span className="error">{errors.department}</span>
          )}
        </div>

        <div className="input-group">
          <label>Gender</label>

          <div className="radio-group">
            {['Male', 'Female', 'Other'].map(gender => (
              <label key={gender}>
                <input
                  type="radio"
                  name="gender"
                  value={gender}
                  checked={student.gender === gender}
                  onChange={handleChange}
                />
                {gender}
              </label>
            ))}
          </div>

          {errors.gender && (
            <span className="error">{errors.gender}</span>
          )}
        </div>

        <button type="submit">Register Student</button>

        <button
          type="button"
          className="reset"
          onClick={handleReset}
        >
          Reset
        </button>
      </form>
    </section>
  );
}

export default StudentForm;