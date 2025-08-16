import React, { useEffect, useState } from 'react';
import DataTable from "app/shared/components/DataTable";
import Button from 'app/shared/components/Button';

export default function IssueReturn() {
    const [bookList, setList] = useState([]);

    useEffect(() => {
            setList([
                { id: 1, barcode:"900099", title: "Atomic Habits", author: "James Clear" },
                { id: 2, barcode:"99787", title: "Deep Work", author: "Cal Newport" },
                { id: 3, barcode:"87787", title: "The Pragmatic Programmer", author: "Andrew Hunt" },
                { id: 4, barcode:"87786", title: "Clean Code", author: "Robert C. Martin" },
                { id: 5, barcode:"65465", title: "Refactoring", author: "Martin Fowler" },
                { id: 6, barcode:"34567", title: "The Lean Startup", author: "Eric Ries" }
            ]);
    },[])

    const columns = [
        { Header: "ID", accessor: "id" },
        { Header: "Barcode", accessor: "barcode" },
        { Header: "Title", accessor: "title" },
        { Header: "Author", accessor: "author" },
        {
            Header: "Action",
            accessor: "action",
            Cell: ({ row }) => (
                <div className="action-buttons">
                    <Button className={'action-button-edit'} onClick={() => alert(` ${row?.id}`)}>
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
        }]
    console.log(bookList);
  return (
    <>
<DataTable columns={columns} data={bookList} />
    </>
  );
}