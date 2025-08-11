import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { CssBaseline } from "@mui/material";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import { ThemeProvider } from "./providers/ThemeProvider";
import { ThemeContextProvider } from "./contexts/ThemeContext";
import App from "./App";
import "./index.css";
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

// Initialize i18n
import './i18n';
import { getDirection } from './i18n';

// Set initial document direction based on stored language
const storedLanguage = localStorage.getItem('i18nextLng') || 'en';
const direction = getDirection(storedLanguage);
document.documentElement.dir = direction;
document.documentElement.lang = storedLanguage;
if (direction === 'rtl') {
  document.body.classList.add('rtl');
}

// Create emotion cache with proper insertion point
const insertionPoint = document.querySelector('meta[name="emotion-insertion-point"]');
const cache = createCache({
  key: 'css',
  ...(insertionPoint && { insertionPoint: insertionPoint as HTMLElement }),
});

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: (failureCount, error: any) => {
        // Don't retry on 401/403 errors
        if (error?.response?.status === 401 || error?.response?.status === 403) {
          return false;
        }
        return failureCount < 3;
      },
    },
    mutations: {
      retry: (failureCount, error: any) => {
        // Only retry on server errors (5xx)
        if (error?.response?.status >= 500) {
          return failureCount < 2;
        }
        return false;
      },
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CacheProvider value={cache}>
      <QueryClientProvider client={queryClient}>
        <ThemeContextProvider>
          <ThemeProvider>
            <CssBaseline />
            <App />
            <ReactQueryDevtools initialIsOpen={false} />
          </ThemeProvider>
        </ThemeContextProvider>
      </QueryClientProvider>
    </CacheProvider>
  </StrictMode>
);
