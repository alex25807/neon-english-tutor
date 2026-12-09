import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { captureYandexOAuthRedirect } from "./game/yandexCloud";

captureYandexOAuthRedirect();

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
