import React from "react";
import { createRoot } from "react-dom/client";
import { MediaProvider } from "@mediakit/media-react";
import { App } from "./App";
import "./styles.css";

const apiKey = import.meta.env.VITE_PEXELS_API_KEY as string | undefined;

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {apiKey ? (
      
      <MediaProvider config={{ apiKey, defaultPerPage: 24 }}>
        <App />
      </MediaProvider>
    ) : (
      <main className="missing-key">
        <h1>Missing API key</h1>
        <p>
          Copy <code>.env.example</code> to <code>.env</code> and set{" "}
          <code>VITE_PEXELS_API_KEY</code> with a free key from pexels.com/api, then restart the
          dev server.
        </p>
      </main>
    )}
  </React.StrictMode>,
);
