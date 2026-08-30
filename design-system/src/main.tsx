import React from "react";
import ReactDOM from "react-dom/client";
import { CanvasPage } from "./pages/Canvas/CanvasPage";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <CanvasPage />
  </React.StrictMode>
);
