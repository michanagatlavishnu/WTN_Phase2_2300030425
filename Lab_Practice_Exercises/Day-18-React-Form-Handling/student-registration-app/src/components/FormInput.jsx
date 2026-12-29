function FormInput({ label, name, type = 'text', value, onChange, error }) {
  return (
    <div className="input-group">
      <label htmlFor={name}>{label}</label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={`Enter ${label.toLowerCase()}`}
      />

      {error && <span className="error">{error}</span>}
    </div>
  );
}

export default FormInput;