import "./Sidebar.css";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { userLogout } from "app/auth/services/authService";
import { masterTypes } from "app/features/directory/directoryCatalog";
import InterfaceIcon from "app/shared/components/InterfaceIcon";

const menus = [
  { label: "Dashboard", icon: "grid", to: "/dashboard" },
  { label: "Books", icon: "book", options: [
    ["Manage Books", "/books/stock"], ["Catalog", "/books"], ["Book Lost", "/books/stock?view=lost"],
    ["Book Lost Details", "/books/stock?view=loss-history"], ["Add book", "/books/create"], ["Import books", "/books/import"],
  ] },
  { label: "Issue / Return", icon: "issue", to: "/issue-return" },
  { label: "Users", icon: "users", options: [
    ["Students", "/directory?type=students"], ["Employees", "/directory?type=employees"], ["Registered users", "/users"],
  ] },
  { label: "Request", icon: "document", options: [
    ["Card requests", "/requests?type=registration"], ["Book requests", "/requests?type=book"],
  ] },
  { label: "Reports", icon: "chart", options: [
    ["Student report", "/reports?report=students"], ["Book issue", "/reports?report=issued"], ["Books returned", "/reports?report=returned"],
  ] },
  { label: "Master Entry", icon: "layers", to: "/master-entry" },
  { label: "Notice", icon: "bell" },
  { label: "Log", icon: "log", options: [["Account", "/account"]] },
];

function closeMenu(event) {
  event.currentTarget.closest("details").open = false;
}

export default function Sidebar({ onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const current = location.pathname + location.search;
  const directoryType = new URLSearchParams(location.search).get("type");
  const onMasterPage = location.pathname === "/settings" ||
    (location.pathname === "/directory" && Object.hasOwn(masterTypes, directoryType));

  async function logout() {
    try {
      await userLogout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <aside className="sidebar" id="library-sidebar">
      <div className="sidebar-header">
        <InterfaceIcon name="book" className="sidebar-logo" />
        <span className="sidebar-title">My Library</span>
      </div>
      <nav className="sidebar-nav" aria-label="Library navigation">
        <ul>
          {menus.map(({ label, icon, to, options }) => (
            <li key={label}>
              {to ? (
                <NavLink className={`nav-item${label === "Master Entry" && onMasterPage ? " active" : ""}`} to={to} end onClick={onNavigate}>
                  <InterfaceIcon name={icon} className="nav-icon" /><span>{label}</span>
                </NavLink>
              ) : options ? (
                <details className="sidebar-group">
                  <summary className={options.some(([, href]) => href === current) ? "nav-item active" : "nav-item"}>
                    <InterfaceIcon name={icon} className="nav-icon" /><span>{label}</span>
                    <InterfaceIcon name="chevron" className="sidebar-chevron" />
                  </summary>
                  <ul className="sidebar-submenu">
                    {options.map(([text, href]) => (
                      <li key={href}>
                        <Link to={href} aria-current={href === current ? "page" : undefined} onClick={(event) => { closeMenu(event); onNavigate(); }}>{text}</Link>
                      </li>
                    ))}
                    {label === "Log" && <li>
                      <button type="button" className="sidebar-logout" onClick={logout}>Logout</button>
                    </li>}
                  </ul>
                </details>
              ) : (
                <span className="nav-item sidebar-unavailable" aria-disabled="true" title="No notice page is configured">
                  <InterfaceIcon name={icon} className="nav-icon" /><span>{label}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
