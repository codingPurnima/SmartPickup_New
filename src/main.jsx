import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import ParentDashboard from "./pages/ParentDashboard.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/parent-dashboard/:parentId" element={<ParentDashboard />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
