"use client";

import { ReactNode, useMemo, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { trpc } from "@/utils/trpc";

function TRPCProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  // Create TRPC client that includes current token in headers.
  // Read token directly from localStorage to avoid provider order coupling.
  const trpcClient = useMemo(() => {
    return trpc.createClient({
      links: [
        httpBatchLink({
          url: "/api/trpc",
          headers() {
            if (typeof window === "undefined") return {};
            const token = localStorage.getItem("auth_token");
            return token ? { authorization: `Bearer ${token}` } : {};
          },
        }),
      ],
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        {children}
      </trpc.Provider>
    </QueryClientProvider>
  );
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <TRPCProvider>
      {children}
    </TRPCProvider>
  );
}