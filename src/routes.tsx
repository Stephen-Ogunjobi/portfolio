import type { RouteObject } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import ContactMe from "./pages/ContactMe";
import Services from "./pages/Services";
import Articles from "./pages/Articles";
import ArticlePage from "./pages/Article";
import NotFound from "./pages/NotFound";

/**
 * Shared by the browser router (App.tsx) and the build-time prerenderer
 * (entry-server.tsx). When adding a client-only route, also add it to the
 * rewrites in vercel.json, otherwise direct visits will return 404.
 */
export const routes: RouteObject[] = [
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "about", element: <About /> },
      { path: "projects", element: <Projects /> },
      { path: "contact", element: <ContactMe /> },
      { path: "services", element: <Services /> },
      { path: "articles", element: <Articles /> },
      { path: "articles/:slug", element: <ArticlePage /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
