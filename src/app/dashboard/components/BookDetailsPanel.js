import React from 'react';
import './BookDetailsPanel.css';
import { ReactComponent as StarIcon } from '../../../assets/icons/star.svg';

const BookDetailsPanel = ({ book }) => {
  if (!book) {
    return (
      <div className="book-details-panel placeholder">
        Select a book to see details
      </div>
    );
  }

  return (
    <div className="book-details-panel">
      <img src={book.cover} alt={book.title} className="detail-book-cover" />
      <h2 className="detail-book-title">{book.title}</h2>
      <p className="detail-book-author">{book.author}</p>

      <div className="detail-stats">
        <div className="stat-item">
          <strong>320</strong>
          <span>Pages</span>
        </div>
        <div className="stat-item">
          <strong>{book.rating}</strong>
          <span>Rating</span>
        </div>
        <div className="stat-item">
          <strong>110</strong>
          <span>Reviews</span>
        </div>
      </div>

      <div className="detail-rating-stars">
        {[...Array(5)].map((_, i) => (
          <StarIcon key={i} className={i < Math.floor(book.rating) ? 'star-filled' : 'star-empty'} />
        ))}
      </div>

      <p className="detail-description">
        Company of One offers a refreshingly original business strategy that's focused
        on empowerment to bring more benefits out of life. Having small provides one with the freedom to
        pursue more meaningful pleasures in life - and avoid the headaches that growth often brings.
      </p>

      <button className="read-now-button">Read Now</button>
    </div>
  );
};

export default BookDetailsPanel;