import React from "react";
import BookForm from "../components/BookForm";
import { Container } from "@mui/material";
// import { createBook } from "../../services/bookService";

export default function CreateBook() {
  const handleFormSubmit = async (data) => {
    console.log("Book Data Submitted:", data);
    //await createBook(data);
  };

  return (
    <Container>
      <BookForm onSubmit={handleFormSubmit} />
    </Container>
  );
}
