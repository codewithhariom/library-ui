import ConfirmDialog from "app/shared/components/ConfirmDialog";
import DataTable from "app/shared/components/DataTable";
import { useState, useEffect } from "react";
import Loader from "app/shared/components/Loader";
import { Link, useNavigate } from "react-router-dom";
import { getRequest } from "app/shared/services/httpService";
import { MenuItem, Stack, TextField } from "@mui/material";
import Button from "app/shared/components/Button";
import { getBook, deleteBook } from "../services/bookService";
import { toast } from "react-toastify";

export default function Book() {
  const navigate = useNavigate();
  const [lookupField, setLookupField] = useState("barcode");
  const [books, setBooks] = useState([]);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const loadBooks = async () => {
      try {
        const response = await getBook();
        setBooks(response.data?.data || []);
      } catch (error) {
        toast.error("Error fetching books: " + (error?.response?.data?.message || error.message || "Unknown Error"));
      } finally {
        setLoading(false);
      }
    }
    loadBooks()
  }, []);

  async function lookup(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("number");
    try {
      const { data } = await getRequest("/book/lookup", { [lookupField]: value });
      navigate(data._id);
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function removeBook(book) {
    setDeleting(true);
    try {
      await deleteBook(book._id);
      setBooks((items) => items.filter(({ _id }) => _id !== book._id));
      toast.success("Book deleted");
      setPendingDelete(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    { Header: "Barcode", accessor: "barcode" },
    { Header: "Title", accessor: "title" },
    { Header: "Author", accessor: "author" },
    { Header: "Publisher", accessor: "publisher" },
    { Header: "Subject", accessor: "subject" },
    { Header: "Course", accessor: "course" },
    { Header: "Source", accessor: "source" },
    { Header: "Accession No", accessor: "accessionNumber" },
    { Header: "ISBN", accessor: "isbn" },
    // { Header: "Almira", accessor: "almira" },
    // { Header: "Self No", accessor: "selfNumber" },
    {
      Header: "Action",
      accessor: "action",
      Cell: ({ row }) => (
        <div className="action-buttons">
          <Link to={row._id}>View</Link>
          <Link to={`${row._id}/edit`}>Edit</Link>
          <Button className="action-button-delete" onClick={() => setPendingDelete(row)}>Delete</Button>
        </div>
      ),

    }
  ];

  if (loading) {
    return <Loader size={40} color="#28a745" />;
  }

  return <>
    <Stack className="ui-panel" component="form" direction={{ xs: "column", sm: "row" }} spacing={1.5} onSubmit={lookup} sx={{ mb: 2 }}>
      <TextField select label="Look up by" value={lookupField} onChange={(event) => setLookupField(event.target.value)}>
        <MenuItem value="barcode">Barcode</MenuItem>
        <MenuItem value="accessionNumber">Accession number</MenuItem>
      </TextField>
      <TextField name="number" label={lookupField === "barcode" ? "Barcode" : "Accession number"} required />
      <Button type="submit" className="primary-button">Find book</Button>
    </Stack>
    <div className="ui-actions" style={{ marginBottom: 10 }}><Link className="secondary-button" to="import">Import books from CSV</Link></div>
    <DataTable columns={columns} data={books} navigateRoute="create" />
    <ConfirmDialog open={Boolean(pendingDelete)} title="Delete book" message={pendingDelete && `Delete “${pendingDelete.title}” from the catalog?`}
      action="Delete book" busy={deleting} onClose={() => setPendingDelete(null)} onConfirm={() => removeBook(pendingDelete)} />
  </>;
}
