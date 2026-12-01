import { createBrowserRouter, RouterProvider } from "react-router-dom";
import AppToaster from "./components/AppToaster";
import { routes } from "./routes";

const router = createBrowserRouter(routes);

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <AppToaster />
    </>
  );
}
