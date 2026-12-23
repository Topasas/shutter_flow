import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: "shutter-flow"
    },
    outDir: "../custom_components/shutter_flow/frontend",
    emptyOutDir: false
  }
});
