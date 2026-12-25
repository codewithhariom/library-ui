import DataTable from "app/shared/components/DataTable";
import { useState, useEffect } from "react";
import Loader from "app/shared/components/Loader";
import Button from "app/shared/components/Button";
import { getBook } from "../services/bookService";
import { toast } from "react-toastify";

export default function Book() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const loadBooks = async () => {
      try {
        const response = await getBook();
        setBooks(response.data?.data || []);
        console.log("response.data?.data ", response.data?.data);
      } catch (error) {
        toast.error("Error fetching books: " + (error?.response?.data?.message || error.message || "Unknown Error"));
      } finally {
        setLoading(false);
      }
    }
    loadBooks()
  }, []);

  const columns = [
    { Header: "Barcode", accessor: "barcode" },
    { Header: "Title", accessor: "title" },
    { Header: "Author", accessor: "author" },
    // { Header: "Publisher", accessor: "publisher" },
    // { Header: "Subject", accessor: "subject" },
    // { Header: "Accession No", accessor: "accessionNumber" },
    // { Header: "ISBN No", accessor: "isbn" },
    // { Header: "Almira", accessor: "almira" },
    // { Header: "Self No", accessor: "selfNumber" },
    {
      Header: "Action",
      accessor: "action",
      Cell: ({ row }) => (
        <div className="action-buttons">
          <Button className={'action-button-edit'} onClick={() => alert(`Edit book ${row?._id}`)}>
            <i className="fas fa-edit"></i>
          </Button>
          <Button className={'action-button-delete'} onClick={() => alert(`Delete book ${row?._id}`)}>
            <i className="fas fa-trash-alt"></i>
          </Button>
          <Button className={'action-button-view'} onClick={() => alert(`View book ${row?._id}`)}>
            <i className="fas fa-eye"></i>
          </Button>
        </div>
      ),
      
    }
  ];

  if (loading) {
    return <Loader size={40} color="#28a745" />;
  }

  return <DataTable columns={columns} data={books} navigateRoute={'create'} />;
}
