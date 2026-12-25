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

  const page = Math.min(currentPage, totalPages || 1);
  const startIndex = (page - 1) * pageSize;
  const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);

  const handlePrev = () => setCurrentPage((p) => Math.max(Math.min(p, page) - 1, 1));
  const handleNext = () => setCurrentPage((p) => Math.min(p + 1, totalPages));

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  const exportCSV = () => {
    const exportColumns = columns.filter(({ accessor }) => accessor !== "action");
    const escape = (rawValue) => {
      const value = String(rawValue ?? "");
      const safeValue = typeof rawValue === "string" && /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
      return '"' + safeValue.replaceAll('"', '""') + '"';
    };
    const rows = [
      exportColumns.map(({ Header }) => escape(Header)),
      ...filteredData.map((row) => exportColumns.map(({ accessor }) => escape(row[accessor]))),
    ];
    const blob = new Blob([rows.map((row) => row.join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "data.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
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
    <div className="data-table-panel">
      <div className="table-actions">
        <div className="table-actions-left">
          <label>Rows per page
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
          <Button onClick={exportCSV} className={'secondary-button'} aria-label="Export CSV">CSV</Button>
          <Button onClick={exportPDF} className={'secondary-button'} aria-label="Export PDF">PDF</Button>
          {navigateRoute && <Button onClick={() => navigate(navigateRoute)} className={'primary-button'} >Add</Button>}
        </div>
      </div>

      <div className="table-scroll" role="region" aria-label="Table records" tabIndex={0}>
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.accessor} scope="col">{col.Header}</th>
            ))}
          </tr>
          <tr className="filter-row">
            {columns.map((col) => (
              <th key={`filter-${col.accessor}`}>
                {col.accessor !== 'action' && (
                  <input
                    type="text"
                    placeholder="Filter…"
                    aria-label={`Filter by ${col.Header}`}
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
              <tr key={row._id || row.id || i}>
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
              <td colSpan={columns.length} className="table-empty">
                {data.length ? "No records match these filters." : "No records to display."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>

      <div className="pagination">
        <div className="pagination-info">
          <strong>{totalRecords}</strong> {totalRecords === 1 ? "record" : "records"}
        </div>
        <div className="pagination-controls">
          <button onClick={handlePrev} disabled={page === 1}>
            Previous
          </button>
          <span>
            Page {page} of {totalPages || 1}
          </span>
          <button onClick={handleNext} disabled={page >= totalPages}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}