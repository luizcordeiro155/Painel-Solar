import { lazy, Suspense } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { SiteContentProvider } from "@/lib/siteContent";
import Home from "@/pages/Home";

// Só a página inicial entra no primeiro carregamento.
const Terms = lazy(() => import("@/pages/Terms"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Admin = lazy(() => import("@/pages/Admin"));
const NotFound = lazy(() => import("@/pages/not-found"));

function Router() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-creme" />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/termos-de-uso" component={Terms} />
        <Route path="/politica-de-privacidade" component={Privacy} />
        <Route path="/admin" component={Admin} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <SiteContentProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
    </SiteContentProvider>
  );
}

export default App;
