// client/vite.config.js
// Proxies API requests to the Express server during development.
// This means fetch('/recognise/file') in the browser hits localhost:3000 not the Vite dev server.

import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      "/recognise": "http://localhost:3000",
      "/history":   "http://localhost:3000",
    },
  },
});
