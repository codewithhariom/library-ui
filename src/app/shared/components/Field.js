// src/components/Field.jsx
import React from 'react';

export default function Field({ label, name, errors, children }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children}
      {errors[name] && <span className="error">{errors[name]}</span>}
    </div>
  );
}