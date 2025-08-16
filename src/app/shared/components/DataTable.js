import React, { useState } from "react";
import "../styles/DataTable.css";
import jsPDF from "jspdf";
import "jspdf-autotable";
import Button from "./Button";
import { useNavigate } from "react-router-dom";

export default function DataTable({ columns, data, defaultPageSize = 10, navigateRoute }) {
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({});
  const navigate = useNavigate();

  const handleFilterChange = (accessor) => (e) => {
    const value = e.target.value;
    setFilters(prevFilters => ({
      ...prevFilters,
      [accessor]: value,
    }));
    setCurrentPage(1); // Reset to first page on filter change
  };

  const filteredData = data.filter(row => {
    return columns.every(col => {
      const filterValue = filters[col.accessor];
      if (!filterValue) {
        return true; // No filter for this column
      }
      const cellValue = String(row[col.accessor]).toLowerCase();
      return cellValue.includes(filterValue.toLowerCase());
    });
  });

  const totalRecords = filteredData.length;
  const totalPages = Math.ceil(totalRecords / pageSize);

  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);

  const handlePrev = () => setCurrentPage((p) => Math.max(p - 1, 1));
  const handleNext = () => setCurrentPage((p) => Math.min(p + 1, totalPages));

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  const exportCSV = () => {
    const headers = columns.map(col => col.Header).join(",");
    const rows = data
      .map(row => columns.map(col => `"${row[col.accessor] ?? ""}"`).join(","))
      .join("\n");

    const csvContent = `data:text/csv;charset=utf-8,${headers}\n${rows}`;
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "data.csv";
    link.click();
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Data Export", 14, 10);
    doc.autoTable({
      head: [columns.map(col => col.Header)],
      body: data.map(row => columns.map(col => row[col.accessor] ?? "")),
    });
    doc.save("data.pdf");
  };

  return (
    <>
      <div className="table-actions">
        <div className="table-actions-left">
          <label>
            <select value={pageSize} onChange={handlePageSizeChange}>
              {[10, 20, 30, 50, 100].map(size => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="table-actions-right">
          <Button onClick={exportCSV} className={'secondary-button'} >CSV</Button>
          <Button onClick={exportPDF} className={'secondary-button'} >PDF</Button>
          {navigateRoute && <Button onClick={() => navigate(navigateRoute)} className={'primary-button'} >Add</Button>}
        </div>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.accessor}>{col.Header}</th>
            ))}
          </tr>
          <tr className="filter-row">
            {columns.map((col) => (
              <th key={`filter-${col.accessor}`}>
                {col.accessor !== 'action' && (
                  <input
                    type="text"
                    placeholder={`Filter by ${col.Header}`}
                    value={filters[col.accessor] || ''}
                    onChange={handleFilterChange(col.accessor)}
                    className="filter-input"
                  />
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paginatedData.length > 0 ? (
            paginatedData.map((row, i) => (
              <tr key={i}>
                {columns.map((col) => (
                  <td key={col.accessor}>
                    {col.Cell ? (
                      <col.Cell row={row} />
                    ) : (
                      row[col.accessor]
                    )}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: "center" }}>
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <div className="pagination-info">
          Total Records: <strong>{totalRecords}</strong>
        </div>
        <div className="pagination-controls">
          <button onClick={handlePrev} disabled={currentPage === 1}>
            Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button onClick={handleNext} disabled={currentPage === totalPages}>
            Next
          </button>
        </div>
      </div>
    </>
  );
}