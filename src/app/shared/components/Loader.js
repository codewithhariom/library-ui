import React from "react";
import "../styles/Loader.css";

export default function Loader({ size = 40, color = "#007bff" }) {
  return (
    <div className="loader-container">
      <div
        className="spinner"
        style={{
          width: size,
          height: size,
          borderTopColor: color
        }}
      ></div>
    </div>
  );
}
