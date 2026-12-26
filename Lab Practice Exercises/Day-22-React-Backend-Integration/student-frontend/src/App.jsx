import { useState, useEffect, useCallback } from 'react';

import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import Dashboard from './components/Dashboard';

import {
  getStudents,
  addStudent,
  updateStudent,
  deleteStudent
} from './services/studentService';

import './App.css';

const initialForm = {
  studentName: '',
  email: '',
  department: '',
  marks: ''
};

function App() {

  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadStudents = useCallback(async () => {

    setLoading(true);
    setError('');

    try {

      const data = await getStudents();

      setStudents(data);

    } catch (err) {

      setError(
        'Unable to load students. Check whether Spring Boot is running. ' +
        err.message
      );

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {

    loadStudents();

  }, [loadStudents]);

  function resetForm() {

    setForm({ ...initialForm });
    setEditingId(null);

  }

  async function handleSubmit(event) {

    event.preventDefault();

    setError('');
    setSuccess('');

    if (
      !form.studentName.trim() ||
      !form.email.trim() ||
      !form.department ||
      form.marks === ''
    ) {

      setError('Please fill all required fields.');
      return;

    }

    const marks = Number(form.marks);

    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {

      setError('Marks must be between 0 and 100.');
      return;

    }

    const studentData = {
      studentName: form.studentName.trim(),
      email: form.email.trim(),
      department: form.department,
      marks: marks
    };

    setBusy(true);

    try {

      if (editingId !== null) {

        await updateStudent(editingId, studentData);

        setSuccess('Student updated successfully!');

      } else {

        await addStudent(studentData);

        setSuccess('Student registered successfully!');

      }

      resetForm();

      await loadStudents();

    } catch (err) {

      setError('Unable to save student. ' + err.message);

    } finally {

      setBusy(false);

    }

  }

  function handleEdit(student) {

    setEditingId(student.studentId);

    setForm({
      studentName: student.studentName,
      email: student.email,
      department: student.department,
      marks: student.marks
    });

    setSuccess('');
    setError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  async function handleDelete(id) {

    const confirmed = window.confirm(
      'Are you sure you want to delete this student?'
    );

    if (!confirmed) {
      return;
    }

    setBusy(true);
    setError('');
    setSuccess('');

    try {

      await deleteStudent(id);

      if (editingId === id) {
        resetForm();
      }

      setSuccess('Student deleted successfully!');

      await loadStudents();

    } catch (err) {

      setError('Unable to delete student. ' + err.message);

    } finally {

      setBusy(false);

    }

  }

  return (

    <div className="app">

      <header>

        <h1>Student Management System</h1>

        <p>Wipro TalentNext - Day 22</p>

        <p>React JS + Spring Boot + MySQL</p>

      </header>

      <main>

        <Dashboard students={students} />

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        {error && (
          <div className="error-message">

            {error}

            <button
              className="retry-btn"
              onClick={loadStudents}
              disabled={loading || busy}
            >
              Refresh Records
            </button>

          </div>
        )}

        <StudentForm
          form={form}
          setForm={setForm}
          onSubmit={handleSubmit}
          onReset={resetForm}
          editingId={editingId}
          busy={busy}
        />

        <StudentList
          students={students}
          search={search}
          setSearch={setSearch}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
          busy={busy}
        />

      </main>

      <footer>

        <p>Developed by Michanagatla Vishnu</p>

        <p>Wipro TalentNext - Full Stack Development</p>

      </footer>

    </div>

  );
}

export default App;