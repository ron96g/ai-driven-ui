"use client";

import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";
import { useMemo } from "react";

function createApolloClient() {
  return new ApolloClient({
    link: new HttpLink({
      uri: "/api/graphql",
    }),
    cache: new InMemoryCache(),
    defaultOptions: {
      watchQuery: { fetchPolicy: "cache-and-network" },
    },
  });
}

let client: ApolloClient | null = null;

export function getApolloClient() {
  if (!client) {
    client = createApolloClient();
  }
  return client;
}

export function useApolloClient() {
  return useMemo(() => getApolloClient(), []);
}
