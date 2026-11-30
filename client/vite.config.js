import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],

  // Prices/statuses shared with the server live in ../shared
  resolve: {
    alias: {
      "@billyarts/shared": fileURLToPath(new URL("../shared", import.meta.url))
    }
  },

  server: {
    port: 5173,

    // During development, API calls and uploaded images go to the Express server
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true
      },
      "/uploads": {
        target: "http://localhost:5000",
        changeOrigin: true
      }
    }
  }
});
