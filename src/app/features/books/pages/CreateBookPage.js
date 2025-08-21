import React from "react";
import BookForm from "../components/BookForm";
import { Container } from "@mui/material";
import { createBook } from "../services/bookService";

export default function CreateBook() {
  const handleFormSubmit = async (data) => {
    await createBook(data);
  };

  return (
    <Container  maxWidth="md" sx={{ py: { xs: 1, md: 2 } }}>
      <BookForm onSubmit={handleFormSubmit} />
    </Container>
  );
}
