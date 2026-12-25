import PageHeading from "app/shared/components/PageHeading";
import Books from "../components/Book";

export default function BooksListPage() {
  return (
    <div className="books-list-page">
      <PageHeading title="Book catalog" description="Find, edit, or import library titles." />
      <Books />
    </div>
  );
}