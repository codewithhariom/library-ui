import "./BookCard.css";

export default function BookCard({ book, onBookClick }) {
  return (
    <button type="button" className="book-card" onClick={() => onBookClick(book)}>
      <span className="book-title">{book.title}</span>
      <span className="book-author">{book.author}</span>
      <span className="book-rating">{book.availableQuantity ?? 0} available</span>
    </button>
  );
}
