"use client";

import { ApolloProvider } from "@apollo/client/react";
import { getApolloClient } from "@/graphql/client";
import { ReactNode, useState, useEffect, useCallback } from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/lib/theme-context";
import { EnvironmentProvider } from "@/lib/environment-context";
import { CommandPalette } from "@/components/ui/CommandPalette";

export function Providers({ children }: { children: ReactNode }) {
  const client = getApolloClient();
  const [cmdkOpen, setCmdkOpen] = useState(false);

  const handleGlobalKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      setCmdkOpen((v) => !v);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, [handleGlobalKeyDown]);

  return (
    <ThemeProvider>
      <ApolloProvider client={client}>
        <EnvironmentProvider>
          {children}
          <CommandPalette open={cmdkOpen} onClose={() => setCmdkOpen(false)} />
          <Toaster
            position="bottom-right"
            richColors
            toastOptions={{
              style: {
                fontFamily: "var(--font-body)",
              },
            }}
          />
        </EnvironmentProvider>
      </ApolloProvider>
    </ThemeProvider>
  );
}
