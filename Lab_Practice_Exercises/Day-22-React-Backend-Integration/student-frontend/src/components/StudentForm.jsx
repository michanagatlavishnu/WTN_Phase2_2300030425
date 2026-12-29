function StudentForm({
  form,
  setForm,
  onSubmit,
  onReset,
  editingId,
  busy
}) {

  function handleChange(event) {

    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  return (
    <section className="card">

      <h2>
        {editingId !== null
          ? 'Update Student'
          : 'Student Registration'}
      </h2>

      <form onSubmit={onSubmit}>

        <div className="form-grid">

          <div className="form-group">
            <label>Student Name</label>

            <input
              type="text"
              name="studentName"
              value={form.studentName}
              onChange={handleChange}
              placeholder="Enter student name"
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter email"
              required
            />
          </div>

          <div className="form-group">
            <label>Department</label>

            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              required
            >
              <option value="">
                Select Department
              </option>

              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="AIML">AIML</option>
              <option value="IT">IT</option>
              <option value="EEE">EEE</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
            </select>
          </div>

          <div className="form-group">
            <label>Marks</label>

            <input
              type="number"
              name="marks"
              value={form.marks}
              onChange={handleChange}
              placeholder="Enter marks"
              min="0"
              max="100"
              step="0.01"
              required
            />
          </div>

        </div>

        <div className="form-actions">

          <button
            type="submit"
            className="primary-btn"
            disabled={busy}
          >
            {busy
              ? 'Please wait...'
              : editingId !== null
                ? 'Update Student'
                : 'Register Student'}
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={onReset}
            disabled={busy}
          >
            Reset
          </button>

        </div>

      </form>

    </section>
  );
}

export default StudentForm;