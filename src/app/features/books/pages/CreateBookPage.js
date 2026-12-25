import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getRequest } from "app/shared/services/httpService";
import Loader from "app/shared/components/Loader";
import BookForm from "../components/BookForm";
import { getBook, getBookById } from "../services/bookService";

export default function CreateBook() {
  const { id } = useParams();
  const [state, setState] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      id ? getBookById(id) : null,
      getBook().then((response) => response.data.data, () => []),
      getRequest("/book/options").then((response) => response.data, () => ({})),
    ]).then(
      ([book, suggestions, masterOptions]) => { if (active) setState({ id, book, suggestions, masterOptions }); },
      (error) => { if (active) setState({ id, error: error.message }); }
    );
    return () => { active = false; };
  }, [id]);

  if (!state || state.id !== id) return <Loader />;
  if (state.error) return <p role="alert">{state.error}</p>;
  return <BookForm key={id || "create"} book={state.book} suggestions={state.suggestions} masterOptions={state.masterOptions} />;
}
