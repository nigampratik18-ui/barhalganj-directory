// client/src/main.jsx
// PHASE 1: Basic React entry point. Renders the placeholder App component.
// AuthProvider, Router, etc. will be wired in during later phases.

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
