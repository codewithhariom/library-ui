import React from "react";
import BookForm from "../components/BookForm";
import { createBook } from "../services/bookService";

export default function CreateBook() {
  const handleFormSubmit = async (data) => {
    await createBook(data);
  };

  return (
      <BookForm onSubmit={handleFormSubmit} />
  );
}
