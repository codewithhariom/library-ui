// src/BookForm.jsx
import React, { useState } from "react";
import "./BookForm.css";
import Button from "app/shared/components/Button";
import InputField from "../../../shared/components/InputField";
import DropdownField from "../../../shared/components/DropdownField";
import { toast } from "react-toastify";
import { createBook } from "../services/bookService";
import { useNavigate } from "react-router-dom";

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
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try{
      const resp= await createBook(values);
      console.log("Book created successfully:", resp);
      if(resp && resp?.data?.success)
        toast.success(resp.data?.message || "Book saved successfully");
      else
        toast.error("Failed to save book:"+ resp?.data?.message || "Unknown error");
    }catch(err){
      console.log("Error book:", err);
      toast.error("Failed: " + err?.data?.error || err.message || "Unknown error");
    }
  };

  return (
    <div className="book-form-container">
      <h2>Book Form</h2>
      <form onSubmit={handleSubmit} className="book-form">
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

          <InputField
            label="Level"
            name="level"
            value={values.level}
            onChange={handleChange}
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
            name="classficationNumber"
            value={values.classficationNumber}
            onChange={handleChange}
            errors={errors}
          />
          <InputField
            label="Edition"
            name="edition"
            value={values.edition}
            onChange={handleChange}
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
        <p><Button type="submit" className="btn-primary">Save</Button>&nbsp;
        <Button type={'button'} className="btn-secondary" onClick={() => navigate(-1)}>Cancel</Button></p>
      </form>
    </div>
  );
}