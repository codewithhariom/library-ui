import { Link } from "react-router-dom";
import "./RecommendedSection.css";
import BookCard from "./BookCard";

export default function RecommendedSection({ books, onBookSelect }) {
  return (
    <section className="recommended-section">
      <div className="section-header">
        <h2>Recently added books</h2>
        <Link to="/books" className="see-all">Browse catalog</Link>
      </div>
      {books.length ? (
        <div className="books-grid">
          {books.slice(0, 4).map((book) => (
            <BookCard key={book._id} book={book} onBookClick={onBookSelect} />
          ))}
        </div>
      ) : <p>No books in your catalog yet.</p>}
    </section>
  );
}
