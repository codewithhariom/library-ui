import React from 'react';
import './BookCard.css';
import { ReactComponent as StarIcon } from '../../../assets/icons/star.svg'; // Star icon for rating

const BookCard = ({ book, onBookClick }) => {
  return (
    <div className="book-card" onClick={() => onBookClick(book)}>
      <img src={book.cover} alt={book.title} className="book-cover" />
      <h3 className="book-title">{book.title}</h3>
      <p className="book-author">{book.author}</p>
      <div className="book-rating">
        <StarIcon className="star-icon" />
        <span>{book.rating}</span>
        <span className="reviews">({book.reviews} Reviews)</span>
      </div>
    </div>
  );
};

export default BookCard;