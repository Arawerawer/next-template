import type { Metadata } from "next";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/features/auth/user";
import { fetchNotes } from "@/features/notes/api";
import { NoteFormDialog } from "@/features/notes/components/note-form-dialog";
import { NoteList } from "@/features/notes/components/note-list";
import { notesQuery } from "@/features/notes/queries";
import { createServerApi } from "@/lib/api/server";

// ==========================================
// 1. Metadata
// ==========================================

export const metadata: Metadata = {
  title: "我的筆記",
};

// ==========================================
// 2. 筆記列表頁
// ==========================================

// 等待時顯示 loading.tsx，抓取失敗顯示 error.tsx
export default async function NotesPage() {
  // 沒登入會導到 /login
  await getCurrentUser();

  const http = await createServerApi();
  const queryClient = new QueryClient();
  // 用 fetchQuery 不用 prefetchQuery：prefetchQuery 會吞掉錯誤，畫面就不會進 error.tsx
  await queryClient.fetchQuery({ ...notesQuery, queryFn: () => fetchNotes(http) });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">我的筆記</h1>
        <NoteFormDialog>
          <Button>
            <PlusIcon />
            新增筆記
          </Button>
        </NoteFormDialog>
      </div>

      <HydrationBoundary state={dehydrate(queryClient)}>
        <NoteList />
      </HydrationBoundary>
    </div>
  );
}
