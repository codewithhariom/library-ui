// src/BookForm.jsx
import React, { useState } from "react";
import "./BookForm.css";
import PageHeading from "app/shared/components/PageHeading";
import Button from "app/shared/components/Button";
import InputField from "../../../shared/components/InputField";
import DropdownField from "../../../shared/components/DropdownField";
import { toast } from "react-toastify";
import { createBook, updateBook } from "../services/bookService";
import { useNavigate } from "react-router-dom";

export default function BookForm({ book, suggestions = [], masterOptions = {} }) {
  const [values, setValues] = useState(() => {
    const defaults = {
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
    classificationNumber: "",
    subject: "",
    course: "",
    source: "",
    edition: "",
    bookType: "",
    price: "",
    publisher: "",
    author: "",
    publicationDate: "",
    };
    return Object.fromEntries(Object.keys(defaults).map((name) => [
      name, name === "publicationDate" ? book?.publicationDate?.slice(0, 10) || "" : book?.[name] ?? "",
    ]));
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const options = (field) => [...new Set([book?.[field], ...(masterOptions[field] || []), ...suggestions.map((item) => item[field])].filter(Boolean))];

  const [titles, setTitles] = useState(() => options("title"));
  const [subjects, setSubjects] = useState(() => options("subject"));
  const [publishers, setPublishers] = useState(() => options("publisher"));
  const [authors, setAuthors] = useState(() => options("author"));
  const [editions, setEditions] = useState(() => options("edition"));
  const [bookTypes, setBookTypes] = useState(() => options("bookType"));
  const [courses, setCourses] = useState(() => options("course"));
  const [sources, setSources] = useState(() => options("source"));
  const [levels, setLevels] = useState(() => options("level"));
  const [languages, setLanguages] = useState(() => options("language"));
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!values.barcode.trim()) er.barcode = "Barcode is required";
    if (!values.title.trim()) er.title = "Title is required";
    if (!values.author.trim()) er.author = "Author is required";
    if (!values.isbn.trim()) er.isbn = "ISBN is required";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || saving) return;
    setSaving(true);
    try{
      const payload = { ...values };
      for (const key of ["publicationDate", "numberOfPages", "price"]) {
        if (payload[key] === "") payload[key] = null;
      }
      if (book) await updateBook(book._id, payload);
      else await createBook(payload);
      toast.success("Book saved");
      navigate("/books");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="book-form-container">
      <PageHeading title={book ? "Edit book" : "Add book"} />
      <form onSubmit={handleSubmit} className="book-form ui-panel">
        <div className="form-grid">
          <InputField
            label="Barcode *"
            name="barcode"
            value={values.barcode}
            onChange={handleChange}
            errors={errors}
            required
          />

          <DropdownField
            label="Title *"
            name="title"
            list={titles}
            setList={setTitles}
            values={values}
            setValues={setValues}
            errors={errors}
            required
          />
          <DropdownField
            label="Subject"
            name="subject"
            list={subjects}
            setList={setSubjects}
            values={values}
            setValues={setValues}
            errors={errors}
          />
          <DropdownField
            label="Publisher"
            name="publisher"
            list={publishers}
            setList={setPublishers}
            values={values}
            setValues={setValues}
            errors={errors}
          />
          <DropdownField
            label="Author"
            name="author"
            list={authors}
            setList={setAuthors}
            values={values}
            setValues={setValues}
            errors={errors}
          />
          <DropdownField
            label="Language"
            name="language"
            list={languages}
            setList={setLanguages}
            values={values}
            setValues={setValues}
            errors={errors}
          />

          <DropdownField
            label="Course"
            name="course"
            list={courses}
            setList={setCourses}
            values={values}
            setValues={setValues}
            errors={errors}
          />
          <DropdownField
            label="Source"
            name="source"
            list={sources}
            setList={setSources}
            values={values}
            setValues={setValues}
            errors={errors}
          />
          <DropdownField
            label="Level"
            name="level"
            list={levels}
            setList={setLevels}
            values={values}
            setValues={setValues}
            errors={errors}
          />
          <InputField
            label="Number of Pages"
            name="numberOfPages"
            type="number"
            value={values.numberOfPages}
            onChange={handleChange}
            errors={errors}
          />
          <InputField
            label="Accession Number"
            name="accessionNumber"
            value={values.accessionNumber}
            onChange={handleChange}
            errors={errors}
          />
          <InputField
            label="ISBN"
            name="isbn"
            value={values.isbn}
            onChange={handleChange}
            errors={errors}
          />
          <InputField
            label="Subtitle"
            name="subtitle"
            value={values.subtitle}
            onChange={handleChange}
            errors={errors}
          />
          <InputField
            label="Shelf Number"
            name="selfNumber"
            value={values.selfNumber}
            onChange={handleChange}
            errors={errors}
          />
          <InputField
            label="Almira"
            name="almira"
            value={values.almira}
            onChange={handleChange}
            errors={errors}
          />
          <InputField
            label="Classification Number"
            name="classificationNumber"
            value={values.classificationNumber}
            onChange={handleChange}
            errors={errors}
          />
          <DropdownField
            label="Edition"
            name="edition"
            list={editions}
            setList={setEditions}
            values={values}
            setValues={setValues}
            errors={errors}
          />
          <DropdownField
            label="Book type"
            name="bookType"
            list={bookTypes}
            setList={setBookTypes}
            values={values}
            setValues={setValues}
            errors={errors}
          />
          <InputField
            label="Price"
            name="price"
            type="number"
            value={values.price}
            onChange={handleChange}
            errors={errors}
          />
          <InputField
            label="Publication Date"
            name="publicationDate"
            type="date"
            value={values.publicationDate}
            onChange={handleChange}
            errors={errors}
          />
        </div>
        <div className="ui-actions"><Button type="submit" disabled={saving} className="btn-primary">Save</Button>
        <Button type={'button'} className="btn-secondary" onClick={() => navigate(-1)}>Cancel</Button></div>
      </form>
    </div>
  );
}