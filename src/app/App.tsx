import { RouterProvider } from "react-router";
import { router } from "./routes";

// ════════════════════════════════════════════════════════════════
// Tabstack — Smart Tab Manager with Tabby
// ════════════════════════════════════════════════════════════════
//
// Routes:
//   /      → Extension Preview (permissions onboarding + Tabby only)
//   /demo  → Full Browser Demo (BrowserWindow + TabBar + TabContent)
//
// Chrome Extension Architecture:
//   See ChromeBridge.ts, background.extension.ts, content.extension.ts
//   and manifest.extension.json for the full extension implementation.
//
// ════════════════════════════════════════════════════════════════

export default function App() {
  return <RouterProvider router={router} />;
}