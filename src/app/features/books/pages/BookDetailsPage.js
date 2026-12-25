import PageHeading from "app/shared/components/PageHeading";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loader from "app/shared/components/Loader";
import { getBookById } from "../services/bookService";

const fields = {
  barcode: "Barcode", author: "Author", isbn: "ISBN", accessionNumber: "Accession number",
  subtitle: "Subtitle", classificationNumber: "Classification", publisher: "Publisher",
  subject: "Subject", bookType: "Book type", course: "Course", source: "Source", language: "Language", level: "Level", edition: "Edition",
  quantity: "Copies", availableQuantity: "Available copies", numberOfPages: "Pages",
  almira: "Cabinet", selfNumber: "Shelf", price: "Price", publicationDate: "Publication date",
};

export default function BookDetailsPage() {
  const { id } = useParams();
  const [state, setState] = useState(null);

  useEffect(() => {
    let active = true;
    getBookById(id).then(
      (book) => { if (active) setState({ id, book }); },
      (error) => { if (active) setState({ id, error: error.message }); }
    );
    return () => { active = false; };
  }, [id]);

  if (!state || state.id !== id) return <Loader />;
  if (state.error) return <p role="alert">{state.error}</p>;
  const { book } = state;
  return (
    <section>
      <PageHeading title={book.title} description={book.author}>
        <Link className="secondary-button" to="/books">Back to books</Link>
        <Link className="primary-button" to="edit">Edit book</Link>
      </PageHeading>
      <dl className="record-details ui-panel">
        {Object.entries(fields).filter(([key]) => book[key] != null && book[key] !== "").map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{key === "publicationDate" ? book[key].slice(0, 10) : book[key]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
