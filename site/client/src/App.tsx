/*
 * Harvest Almanac — shell global do Farmaville.
 * Direção: editorial rural contemporânea, assimetria acolhedora e textura de papel.
 */
import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import FarmavilleCompanion from "./components/FarmavilleCompanion";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
const Product = lazy(() => import("./pages/Product"));
const Cart = lazy(() => import("./pages/Cart"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Account = lazy(() => import("./pages/Account"));
const About = lazy(() => import("./pages/About"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Checkout = lazy(() => import("./pages/Checkout"));
import { ShopProvider } from "./contexts/ShopContext";
function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/produto/:code"} component={Product} />
      <Route path={"/carrinho"} component={Cart} />
      <Route path={"/desejos"} component={Wishlist} />
      <Route path={"/conta"} component={Account} />
      <Route path={"/sobre"} component={About} />
      <Route path={"/duvidas"} component={FAQ} />
      <Route path={"/checkout"} component={Checkout} />
      <Route path={"/privacidade"} component={Privacy} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <ShopProvider>
          <TooltipProvider>
            <Toaster />
            <Suspense fallback={<div className="immersive-route-loading" role="status">Carregando a Farmaville…</div>}><Router /></Suspense>
            <FarmavilleCompanion />
          </TooltipProvider>
        </ShopProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
