import React from "react";
import "../styles/Loader.css";

export default function Loader({ size = 24, color = "var(--accent)" }) {
  return (
    <div className="loader-container" role="status">
      <div
        className="spinner" aria-hidden="true"
        style={{
          width: size,
          height: size,
          borderTopColor: color
        }}
      ></div>
      <span>Loading…</span>
    </div>
  );
}
