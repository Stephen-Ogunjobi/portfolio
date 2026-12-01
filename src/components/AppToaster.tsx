import { Toaster } from "react-hot-toast";

/** Site-styled toast container (rendered on the server too, so hydration matches). */
export default function AppToaster() {
  return (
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
  );
}
