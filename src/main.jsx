import React from "react";
import { createRoot } from "react-dom/client";
import { ChakraProvider, extendTheme } from "@chakra-ui/react";
import App from "./App.jsx";
import "./App.css";

const theme = extendTheme({
  styles: {
    global: {
      body: {
        bg: "#EEF4FF",
        color: "#111827"
      }
    }
  },
  fonts: {
    heading: "Inter, ui-sans-serif, system-ui, sans-serif",
    body: "Inter, ui-sans-serif, system-ui, sans-serif"
  },
  config: {
    initialColorMode: "light",
    useSystemColorMode: false
  }
});

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ChakraProvider theme={theme}>
      <App />
    </ChakraProvider>
  </React.StrictMode>
);
