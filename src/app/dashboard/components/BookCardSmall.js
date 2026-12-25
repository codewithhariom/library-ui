import "./BookCard.css";

export default function BookCardSmall({ book, onBookClick }) {
  return (
    <button type="button" className="book-card-small" onClick={() => onBookClick(book)}>
      <span className="book-title-small">{book.title}</span>
      <span className="book-author-small">{book.author}</span>
    </button>
  );
}
