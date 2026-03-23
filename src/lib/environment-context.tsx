"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_ENVIRONMENTS } from "@/graphql/queries/environments";

export interface Environment {
  id: string;
  name: string;
  color: string;
  status: "ONLINE" | "DEGRADED" | "OFFLINE";
}

interface EnvironmentContextValue {
  /** All available environments */
  environments: Environment[];
  /** Currently selected environment (always defined after load) */
  current: Environment | null;
  /** The selected environment ID */
  selectedId: string;
  /** Switch to a different environment */
  select: (id: string) => void;
  /** Whether the environments list is still loading */
  loading: boolean;
}

const EnvironmentContext = createContext<EnvironmentContextValue>({
  environments: [],
  current: null,
  selectedId: "",
  select: () => {},
  loading: true,
});

const STORAGE_KEY = "dl-environment";
const DEFAULT_ENV = "env-prod";

export function EnvironmentProvider({ children }: { children: ReactNode }) {
  const { data, loading } = useQuery<{ environments: Environment[] }>(GET_ENVIRONMENTS);
  const environments = data?.environments ?? [];

  const [selectedId, setSelectedId] = useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_ENV;
    return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_ENV;
  });

  const select = useCallback((id: string) => {
    setSelectedId(id);
    localStorage.setItem(STORAGE_KEY, id);
  }, []);

  // If stored selection doesn't match any environment, fall back to first available
  useEffect(() => {
    if (environments.length > 0 && !environments.find((e) => e.id === selectedId)) {
      select(environments[0].id);
    }
  }, [environments, selectedId, select]);

  const current = environments.find((e) => e.id === selectedId) ?? null;

  return (
    <EnvironmentContext.Provider value={{ environments, current, selectedId, select, loading }}>
      {children}
    </EnvironmentContext.Provider>
  );
}

export function useEnvironment() {
  return useContext(EnvironmentContext);
}
