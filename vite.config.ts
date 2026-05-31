import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  base: "/active-todo/", // Custom base path for GitHub Pages deployment (matches repository active-todo)
  build: {
    outDir: "docs", // Compile directly to 'docs' folder for main-branch hosting
  },
});
