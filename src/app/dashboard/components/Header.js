import { Link, useLocation } from "react-router-dom";
import "./Header.css";
import InterfaceIcon from "app/shared/components/InterfaceIcon";

const sections = {
  dashboard: "Dashboard", books: "Books", "issue-return": "Issue / Return", directory: "Library directory",
  "master-entry": "Master Entry", requests: "Requests", reports: "Reports", settings: "Library settings", users: "Registered users", account: "Account",
};

export default function Header({ menuOpen, onMenuToggle }) {
  const { pathname } = useLocation();
  const section = sections[pathname.split("/")[1]] || "Library";
  return (
    <header className="header">
      <div className="header-context">
        <button type="button" className="header-menu" aria-controls="library-sidebar" aria-expanded={menuOpen} onClick={onMenuToggle}>
          <InterfaceIcon name="menu" /><span>Menu</span>
        </button>
        <span className="header-section">{section}</span>
      </div>
      <div className="header-actions">
        <Link to="/books" className="header-link"><InterfaceIcon name="search" /><span>Find a book</span></Link>
        <Link to="/account" className="header-link header-account"><InterfaceIcon name="user" /><span>Account</span></Link>
      </div>
    </header>
  );
}
