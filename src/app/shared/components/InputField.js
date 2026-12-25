
import React from 'react';
import Field from './Field';

export default function InputField({ label, name, type = "text", value, onChange, errors, required = false }) {
  return (
    <Field label={label} name={name} errors={errors}>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        className="input"
        required={required}
        aria-invalid={errors?.[name] ? true : undefined}
        aria-describedby={errors?.[name] ? `${name}-error` : undefined}
      />
    </Field>
  );
}