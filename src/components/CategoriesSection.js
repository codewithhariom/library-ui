import React, { useState } from 'react';
import './CategoriesSection.css';
import CategoryFilter from './CategoryFilter';
import BookCardSmall from './BookCardSmall';

const allBooks = [
  { id: 5, title: 'The Bees', author: 'Laline Paull', cover: 'https://via.placeholder.com/100x150/e9e9e9/ffffff?text=Book+Cover', category: 'Fantasy' },
  { id: 6, title: 'Real Help', author: 'Ayodeji Awosika', cover: 'https://via.placeholder.com/100x150/d9d9d9/ffffff?text=Book+Cover', category: 'Self-Improvement' },
  { id: 7, title: 'The Fact of a Body', author: 'Alexandria Marzano-Lesnevich', cover: 'https://via.placeholder.com/100x150/c9c9c9/ffffff?text=Book+Cover', category: 'True Crime' },
  { id: 8, title: 'The Room', author: 'Jonas Karlsson', cover: 'https://via.placeholder.com/100x150/b9b9b9/ffffff?text=Book+Cover', category: 'Fiction' },
  { id: 9, title: 'Through the Woods', author: 'Cate Emond', cover: 'https://via.placeholder.com/100x150/a9a9a9/ffffff?text=Book+Cover', category: 'Horror' },
  // Add more books with various categories
];

const categories = ['All', 'Sci-Fi', 'Fantasy', 'Drama', 'Thriller', 'Business', 'Education', 'Geography'];

const CategoriesSection = ({ onBookSelect }) => {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredBooks = activeCategory === 'All'
    ? allBooks
    : allBooks.filter(book => book.category === activeCategory);

  return (
    <section className="categories-section">
      <div className="section-header">
        <h2>Categories</h2>
      </div>
      <CategoryFilter
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />
      <div className="category-books-grid">
        {filteredBooks.map((book) => (
          <BookCardSmall key={book.id} book={book} onBookClick={onBookSelect} />
        ))}
      </div>
    </section>
  );
};

export default CategoriesSection;