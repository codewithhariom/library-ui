import { useEffect, useRef, useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "../../dashboard/components/Header";
import Sidebar from "../../dashboard/components/Sidebar";
import "../../../App.css";

export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const layout = useRef(null);

  useEffect(() => {
    if (menuOpen) layout.current?.querySelector(".sidebar-nav a")?.focus();
  }, [menuOpen]);

  function closeOnEscape(event) {
    if (event.key !== "Escape" || !menuOpen) return;
    setMenuOpen(false);
    layout.current?.querySelector(".header-menu")?.focus();
  }
  return (
    <div ref={layout} onKeyDown={closeOnEscape} className={`app-container${menuOpen ? " menu-open" : ""}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Sidebar onNavigate={() => setMenuOpen(false)} />
      <div className="main-area">
        <Header menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((open) => !open)} />
        <div className="content-and-details">
          <main className="main-body" id="main-content" tabIndex={-1}>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
