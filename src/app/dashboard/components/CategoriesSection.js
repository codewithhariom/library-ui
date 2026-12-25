import { useState } from "react";
import { MenuItem, TextField } from "@mui/material";
import "./CategoriesSection.css";
import BookCardSmall from "./BookCardSmall";

export default function CategoriesSection({ books, onBookSelect }) {
  const [subject, setSubject] = useState("");
  const subjects = [...new Set(books.map((book) => book.subject).filter(Boolean))].sort();
  if (!subjects.length) return null;
  const matches = subject ? books.filter((book) => book.subject === subject) : books;

  return (
    <section className="categories-section">
      <div className="section-header">
        <h2>Browse by subject</h2>
        <TextField select label="Subject" value={subject} onChange={(event) => setSubject(event.target.value)}>
          <MenuItem value="">All subjects</MenuItem>
          {subjects.map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
        </TextField>
      </div>
      <div className="category-books-grid">
        {matches.slice(0, 6).map((book) => (
          <BookCardSmall key={book._id} book={book} onBookClick={onBookSelect} />
        ))}
      </div>
    </section>
  );
}
