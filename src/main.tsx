import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { StyleProvider } from "@ant-design/cssinjs"

import "@ant-design/v5-patch-for-react-19"
import "flag-icons/css/flag-icons.min.css"
import "./index.css"
import App from "./App.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StyleProvider layer>
      <ThemeProvider defaultTheme="light">
        <App />
      </ThemeProvider>
    </StyleProvider>
  </StrictMode>
)
