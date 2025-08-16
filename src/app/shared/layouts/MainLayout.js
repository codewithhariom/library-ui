import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../../dashboard/components/Header";
import Sidebar from "../../dashboard/components/Sidebar";
import "../../../App.css";

export default function MainLayout() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-area">
        <Header />
        <div className="content-and-details">
          <main className="main-body">
            <Outlet /> {/* Page content will appear here */}
          </main>
        </div>
      </div>
    </div>
  );
}

