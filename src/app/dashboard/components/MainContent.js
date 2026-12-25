import React from 'react';
import './MainContent.css';
import RecommendedSection from './RecommendedSection';
import CategoriesSection from './CategoriesSection';

const MainContent = ({ books, onBookSelect }) => {
  return (
    <div className="main-content">
      <RecommendedSection books={books} onBookSelect={onBookSelect} />
      <CategoriesSection books={books} onBookSelect={onBookSelect} />
    </div>
  );
};

export default MainContent;