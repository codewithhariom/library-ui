import React from 'react';
import './RecommendedSection.css';
import BookCard from './BookCard';

const recommendedBooks = [
  {
    id: 1,
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    cover: 'https://via.placeholder.com/150x200/e0e0e0/ffffff?text=Book+Cover', // Replace with actual image paths
    rating: 4.8,
    reviews: 1200,
  },
  {
    id: 2,
    title: 'How Innovation Works',
    author: 'Matt Ridley',
    cover: 'https://via.placeholder.com/150x200/d0d0d0/ffffff?text=Book+Cover',
    rating: 4.5,
    reviews: 980,
  },
  {
    id: 3,
    title: 'Company of One',
    author: 'Paul Jarvis',
    cover: 'https://via.placeholder.com/150x200/c0c0c0/ffffff?text=Book+Cover',
    rating: 4.7,
    reviews: 1500,
  },
  {
    id: 4,
    title: 'Stupore E Tremori',
    author: 'Amelie Nothomb',
    cover: 'https://via.placeholder.com/150x200/b0b0b0/ffffff?text=Book+Cover',
    rating: 4.2,
    reviews: 750,
  },
];

const RecommendedSection = ({ onBookSelect }) => {
  return (
    <section className="recommended-section">
      <div className="section-header">
        <h2>Recommended</h2>
        <a href="#" className="see-all">See All</a>
      </div>
      <div className="books-grid">
        {recommendedBooks.map((book) => (
          <BookCard key={book.id} book={book} onBookClick={onBookSelect} />
        ))}
      </div>
    </section>
  );
};

export default RecommendedSection;