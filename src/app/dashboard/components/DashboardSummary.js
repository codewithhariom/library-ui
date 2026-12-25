import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import InterfaceIcon from "app/shared/components/InterfaceIcon";
import { getRequest } from "app/shared/services/httpService";
import "./DashboardSummary.css";

const cards = [
  { label: "Book Record", count: "books", to: "/books/stock", icon: "book" },
  { label: "Book Issue", count: "issued", to: "/issue-return", icon: "issue" },
  { label: "Books Returned", count: "returned", to: "/reports?report=returned", icon: "returned" },
  { label: "No Dues", to: "/reports?report=students", icon: "check" },
  { label: "Card Request", count: "cardRequests", to: "/requests?type=registration&status=pending", icon: "card" },
  { label: "Registered Users", count: "users", to: "/users", icon: "users" },
  { label: "Lost Books", count: "lost", to: "/books/stock?view=lost", icon: "missing" },
  { label: "Student Record", count: "students", to: "/directory?type=students", icon: "student" },
  { label: "Books Request", count: "bookRequests", to: "/requests?type=book&status=pending", icon: "document" },
  { label: "Employee Record", count: "employees", to: "/directory?type=employees", icon: "employee" },
];

const formatCount = new Intl.NumberFormat();

export default function DashboardSummary({ totals }) {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    let active = true;
    function loadCount(key, request) {
      request.then((count) => {
        if (active) setCounts((current) => ({ ...current, [key]: count }));
      }).catch(() => {
        // Keep the count unavailable when the service denies access or cannot respond.
      });
    }

    getRequest("/auth/me").then(({ data }) => {
      if (!active) return;
      if (data.role === "admin" || data.permissions?.includes("users:read")) {
        loadCount("users", getRequest("/auth/users").then(({ count }) => count));
      }
      if (data.role === "admin") {
        loadCount("cardRequests", getRequest("/library-requests", {
          type: "registration", status: "pending",
        }).then(({ data }) => data.length));
        loadCount("bookRequests", getRequest("/library-requests", {
          type: "book", status: "pending",
        }).then(({ data }) => data.length));
      }
    }).catch(() => {
      // The main dashboard totals are loaded independently.
    });

    return () => { active = false; };
  }, []);

  const values = { ...totals, ...counts, lost: totals?.stock?.lost };

  return (
    <section className="dashboard-summary" aria-label="Library summary">
      <div className="dashboard-summary-grid">
        {cards.map(({ label, count, to, icon }) => (
          <Link key={label} to={to} className="dashboard-summary-card">
            <span className="dashboard-summary-icon"><InterfaceIcon name={icon} /></span>
            <span className="dashboard-summary-count">
              {Number.isFinite(values[count]) ? formatCount.format(values[count]) : <span aria-label="Count unavailable">—</span>}
            </span>
            <span className="dashboard-summary-label">{label}</span>
          </Link>
        ))}
      </div>
      {totals?.stock && totals.stock.lowStock > 0 && (
        <p><Link to="/books/stock">{formatCount.format(totals.stock.lowStock)} title(s) low on stock</Link></p>
      )}
    </section>
  );
}
