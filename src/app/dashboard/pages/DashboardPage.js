import React from "react";
import MainContent from "../components/MainContent";
import BookDetailsPanel from "../components/BookDetailsPanel";

export default function DashboardPage() {
    const [selectedBook, setSelectedBook] = React.useState(null);

    const handleBookSelect = (book) => {
        setSelectedBook(book);
    };

    return (
        <>
            <MainContent onBookSelect={handleBookSelect} />
            {selectedBook && <BookDetailsPanel book={selectedBook} />}
        </>
    );
}
