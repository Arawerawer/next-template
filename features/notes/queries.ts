import { queryOptions } from "@tanstack/react-query";
import { fetchNotes } from "@/features/notes/api";
import { apiClient } from "@/lib/api/client";

// ==========================================
// 1. 筆記列表
// ==========================================

// server 預抓時要覆寫 queryFn，因為 /api 是相對路徑，在 server 上不能用
export const notesQuery = queryOptions({
  queryKey: ["notes"],
  queryFn: () => fetchNotes(apiClient),
});
