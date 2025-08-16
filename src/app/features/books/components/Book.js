import DataTable from "app/shared/components/DataTable";
import { useState, useEffect } from "react";
import Loader from "app/shared/components/Loader";
import Button from "app/shared/components/Button";

export default function Book() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
      setBooks([
        { id: 1, title: "Atomic Habits", author: "James Clear" },
        { id: 2, title: "Deep Work", author: "Cal Newport" },
        { id: 3, title: "The Pragmatic Programmer", author: "Andrew Hunt" },
        { id: 4, title: "Clean Code", author: "Robert C. Martin" },
        { id: 5, title: "Refactoring", author: "Martin Fowler" },
        { id: 6, title: "The Lean Startup", author: "Eric Ries" }
      ]);
      setLoading(false);
  }, []);

  const columns = [
    { Header: "ID", accessor: "id" },
    { Header: "Title", accessor: "title" },
    { Header: "Author", accessor: "author" },
    {
      Header: "Action",
      accessor: "action",
      Cell: ({ row }) => (
        <div className="action-buttons">
          <Button className={'action-button-edit'} onClick={() => alert(`Edit book ${row?.id}`)}>
            <i className="fas fa-edit"></i>
          </Button>
          <Button className={'action-button-delete'}>
            <i className="fas fa-trash-alt"></i>
          </Button>
          <Button className={'action-button-view'}>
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
