
import React, { useState } from 'react';
import Field from './Field';

export default function DropdownField({ label, name, list, setList, values, setValues, errors, required = false }) {
  const [adding, setAdding] = useState(false);
  const [newEntryValue, setNewEntryValue] = useState("");

  const handleSelect = (e) => {
    const value = e.target.value;
    if (value === "__new__") {
      setAdding(true);
      setValues(v => ({ ...v, [name]: "" }));
    } else {
      setValues(v => ({ ...v, [name]: value }));
    }
  };

  const saveNewEntry = () => {
    if (!newEntryValue.trim()) return;
    if (!list.includes(newEntryValue)) {
      setList(prevList => [...prevList, newEntryValue]);
    }
    setValues(v => ({ ...v, [name]: newEntryValue }));
    setAdding(false);
    setNewEntryValue("");
  };

  const cancelNewEntry = () => {
    setAdding(false);
    setNewEntryValue("");
  };

  return (
    <Field label={label} name={name} errors={errors}>
      {!adding ? (
        <select
          id={name}
          name={name}
          value={values[name] || ""}
          onChange={handleSelect}
          className="input"
          required={required}
          aria-invalid={errors?.[name] ? true : undefined}
          aria-describedby={errors?.[name] ? `${name}-error` : undefined}
        >
          <option value="">-- Select {label} --</option>
          {list.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
          <option value="__new__">+ Add new</option>
        </select>
      ) : (
        <div className="inline-input">
          <input
            id={name}
            type="text"
            value={newEntryValue}
            onChange={(e) => setNewEntryValue(e.target.value)}
            placeholder={`Enter new ${label.toLowerCase()}`}
            className="input"
            autoFocus
          />
          <button type="button" aria-label="Save new value" title="Save" onClick={saveNewEntry} className="btn-icon">
            <i className="fas fa-check" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Cancel new value" title="Cancel" onClick={cancelNewEntry} className="btn-icon">
            <i className="fas fa-times" aria-hidden="true" />
          </button>
        </div>
      )}
    </Field>
  );
}