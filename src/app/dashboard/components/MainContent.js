import React from 'react';
import './MainContent.css';
import RecommendedSection from './RecommendedSection';
import CategoriesSection from './CategoriesSection';

const MainContent = ({ onBookSelect }) => {
  return (
    <div className="main-content">
      <RecommendedSection onBookSelect={onBookSelect} />
      <CategoriesSection onBookSelect={onBookSelect} />
    </div>
  );
};

export default MainContent;