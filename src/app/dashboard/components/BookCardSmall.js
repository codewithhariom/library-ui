import React from 'react';
import './BookCardSmall.css'; // Specific styles for smaller cards

const BookCardSmall = ({ book, onBookClick }) => {
  return (
    <div className="book-card-small" onClick={() => onBookClick(book)}>
      <img src={book.cover} alt={book.title} className="book-cover-small" />
      <h4 className="book-title-small">{book.title}</h4>
      <p className="book-author-small">{book.author}</p>
    </div>
  );
};

export default BookCardSmall;