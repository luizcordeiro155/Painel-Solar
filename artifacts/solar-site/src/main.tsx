import { createRoot } from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/archivo/wdth-italic.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import App from "./App";
import "./index.css";
import "./adminLoginEnhancer";
import { initMotionTier } from "./lib/motionTier";
import { initAnchorLinks, initSpotlight, loadScrollKit } from "./lib/scroll";

initMotionTier();
initSpotlight();
initAnchorLinks();

createRoot(document.getElementById("root")!).render(<App />);

// Rolagem suave e cenas: baixadas depois da primeira pintura, só no modo completo.
if (window.location.pathname !== "/admin") loadScrollKit();
