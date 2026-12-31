"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// ==========================================
// 1. TanStack Query Provider
// ==========================================

// 放在 (app) layout，不放根 layout：登出時會跟著卸載、清空快取，換帳號登入才不會看到前一個人的資料
export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // server 已經給初始資料，30 秒內不重抓
          queries: { staleTime: 30_000 },
        },
      })
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
