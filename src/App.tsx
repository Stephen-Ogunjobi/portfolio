import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import AppLayout from "./components/AppLayout";
import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import ContactMe from "./pages/ContactMe";
import Services from "./pages/Services";

export default function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <AppLayout />,
      children: [
        {
          index: true,
          element: <Home />,
        },
        {
          path: "about",
          element: <About />,
        },
        {
          path: "projects",
          element: <Projects />,
        },
        {
          path: "contact",
          element: <ContactMe />,
        },
        {
          path: "services",
          element: <Services />,
        },
      ],
    },
  ]);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#0a0a0a",
            color: "#f0f0f0",
            border: "1px solid rgb(255 255 255 / 0.14)",
            borderRadius: "12px",
            padding: "10px 14px",
            fontSize: "14px",
            boxShadow: "0 20px 40px -12px rgb(0 0 0 / 0.8)",
          },
          success: { iconTheme: { primary: "#3cd3a4", secondary: "#000" } },
          error: { iconTheme: { primary: "#f87171", secondary: "#000" } },
        }}
      />
    </>
  );
}
