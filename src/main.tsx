import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/geist-mono/400.css";
import "@fontsource/geist-mono/500.css";
import App from "./App.tsx";
import "./index.css";
import { initializeAnalytics } from "./lib/analytics.ts";

initializeAnalytics(import.meta.env.VITE_GA_MEASUREMENT_ID);

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Prerendered pages (see scripts/prerender.mjs) are hydrated in place. Anything
// else — including the static 404 page served for an unknown URL — renders fresh.
if (root.dataset.prerendered && root.dataset.prerendered === window.location.pathname) {
  hydrateRoot(root, app);
} else {
  root.replaceChildren();
  createRoot(root).render(app);
}
