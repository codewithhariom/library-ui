import React from 'react';
import './App.css'; // Global styles or layout styles
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MainContent from './components/MainContent';
import BookDetailsPanel from './components/BookDetailsPanel';

function App() {
  // State for selected book to display in BookDetailsPanel
  const [selectedBook, setSelectedBook] = React.useState(null);

  const handleBookSelect = (book) => {
    setSelectedBook(book);
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-area">
        <Header />
        <div className="content-and-details">
          <MainContent onBookSelect={handleBookSelect} />
          {selectedBook && <BookDetailsPanel book={selectedBook} />}
        </div>
      </div>
    </div>
  );
}

export default App;