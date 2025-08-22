import React, { useState } from "react";
import "./BookForm.css";
import Button from "app/shared/components/Button";

export default function BookForm() {
  const [values, setValues] = useState({
    barcode: "",
    title: "",
    level: "",
    numberOfPages: "",
    accessionNumber: "",
    isbn: "",
    subtitle: "",
    language: "",
    selfNumber: "",
    almira: "",
    classficationNumber: "",
    subject: "",
    edition: "",
    price: "",
    publisher: "",
    author: "",
    publicationDate: "",
  });

  const [errors, setErrors] = useState({});

  const [titles, setTitles] = useState(["Introduction to Algorithms", "React Basics"]);
  const [subjects, setSubjects] = useState(["Computer Science", "Mathematics"]);
  const [publishers, setPublishers] = useState(["Pearson", "O'Reilly"]);
  const [authors, setAuthors] = useState(["Thomas H. Cormen", "Robert Lafore"]);
  const [languages, setLanguages] = useState(["English", "Hindi", "Spanish"]);

  const [adding, setAdding] = useState({
    title: false,
    subject: false,
    publisher: false,
    author: false,
    language: false,
  });

  // 🔑 temporary state for new entry text
  const [newEntry, setNewEntry] = useState({
    title: "",
    subject: "",
    publisher: "",
    author: "",
    language: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSelect = (name, value) => {
    if (value === "__new__") {
      setAdding((a) => ({ ...a, [name]: true }));
      setValues((v) => ({ ...v, [name]: "" }));
    } else {
      setValues((v) => ({ ...v, [name]: value }));
    }
  };

  const saveNewEntry = (name, list, setList) => {
    if (!newEntry[name].trim()) return;
    if (!list.includes(newEntry[name])) {
      setList([...list, newEntry[name]]);
    }
    setValues((v) => ({ ...v, [name]: newEntry[name] }));
    setAdding((a) => ({ ...a, [name]: false }));
    setNewEntry((ne) => ({ ...ne, [name]: "" }));
  };

  const cancelNewEntry = (name) => {
    setAdding((a) => ({ ...a, [name]: false }));
    setNewEntry((ne) => ({ ...ne, [name]: "" }));
  };

  const validate = () => {
    const er = {};
    if (!values.barcode.trim()) er.barcode = "Barcode is required";
    if (!values.title.trim()) er.title = "Title is required";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    console.log("Submitting:", values);
    alert("Submitted:\n" + JSON.stringify(values, null, 2));
  };

  const Field = ({ label, name, children }) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children}
      {errors[name] && <span className="error">{errors[name]}</span>}
    </div>
  );

  // 🔄 helper for dropdown + add new entry
  const DropdownField = ({ label, name, list, setList, required = false }) => (
    <Field label={label} name={name}>
      {!adding[name] ? (
        <select
          name={name}
          value={values[name] || ""}
          onChange={(e) => handleSelect(name, e.target.value)}
          className="input"
          required={required}
        >
          <option value="">-- Select {label} --</option>
          {list.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
          <option value="__new__">+ Add new</option>
        </select>
      ) : (
        <div className="inline-input">
          <input
            type="text"
            value={newEntry[name]}
            onChange={(e) => setNewEntry({ ...newEntry, [name]: e.target.value })}
            placeholder={`Enter new ${label.toLowerCase()}`}
            className="input"
            autoFocus
          />
          <button
            type="button"
            title="Save"
            onClick={() => saveNewEntry(name, list, setList)}
            className="btn-icon"
          >
            💾
          </button>
          <button
            type="button"
            title="Cancel"
            onClick={() => cancelNewEntry(name)}
            className="btn-icon"
          >
            ❌
          </button>
        </div>
      )}
    </Field>
  );

  return (
    <div className="book-form-container">
      <h2>Book Form</h2>
      <form onSubmit={handleSubmit} className="book-form">
        <div className="form-grid">

          {/* Barcode */}
          <Field label="Barcode *" name="barcode">
            <input
              id="barcode"
              name="barcode"
              type="text"
              value={values.barcode}
              onChange={handleChange}
              className="input"
              required
            />
          </Field>

          {/* Dropdown fields */}
          <DropdownField label="Title *" name="title" list={titles} setList={setTitles} required />
          <DropdownField label="Subject" name="subject" list={subjects} setList={setSubjects} />
          <DropdownField label="Publisher" name="publisher" list={publishers} setList={setPublishers} />
          <DropdownField label="Author" name="author" list={authors} setList={setAuthors} />
          <DropdownField label="Language" name="language" list={languages} setList={setLanguages} />

          {/* Other text fields */}
          <Field label="Level" name="level"><input type="text" name="level" value={values.level} onChange={handleChange} className="input" /></Field>
          <Field label="Number of Pages" name="numberOfPages"><input type="number" name="numberOfPages" value={values.numberOfPages} onChange={handleChange} className="input" /></Field>
          <Field label="Accession Number" name="accessionNumber"><input type="text" name="accessionNumber" value={values.accessionNumber} onChange={handleChange} className="input" /></Field>
          <Field label="ISBN" name="isbn"><input type="text" name="isbn" value={values.isbn} onChange={handleChange} className="input" /></Field>
          <Field label="Subtitle" name="subtitle"><input type="text" name="subtitle" value={values.subtitle} onChange={handleChange} className="input" /></Field>
          <Field label="Shelf Number" name="selfNumber"><input type="text" name="selfNumber" value={values.selfNumber} onChange={handleChange} className="input" /></Field>
          <Field label="Almira" name="almira"><input type="text" name="almira" value={values.almira} onChange={handleChange} className="input" /></Field>
          <Field label="Classification Number" name="classficationNumber"><input type="text" name="classficationNumber" value={values.classficationNumber} onChange={handleChange} className="input" /></Field>
          <Field label="Edition" name="edition"><input type="text" name="edition" value={values.edition} onChange={handleChange} className="input" /></Field>
          <Field label="Price" name="price"><input type="number" name="price" value={values.price} onChange={handleChange} className="input" /></Field>
          <Field label="Publication Date" name="publicationDate"><input type="date" name="publicationDate" value={values.publicationDate} onChange={handleChange} className="input" /></Field>
        </div>

        <Button type="submit" className="btn-primary">Save</Button>
      </form>
    </div>
  );
}
