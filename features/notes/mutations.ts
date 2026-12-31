import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createNote, deleteNote, updateNote } from "@/features/notes/api";
import { notesQuery } from "@/features/notes/queries";
import type { NoteInput } from "@/features/notes/schemas";
import { apiClient } from "@/lib/api/client";

// onSuccess 回傳 invalidateQueries 的 promise：等列表更新完才算完成，視窗關掉時就看得到新資料

// ==========================================
// 1. 新增／編輯
// ==========================================

// 有傳 noteId 就是編輯
export function useSaveNote(noteId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: NoteInput) =>
      noteId ? updateNote(apiClient, noteId, input) : createNote(apiClient, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notesQuery.queryKey }),
  });
}

// ==========================================
// 2. 刪除
// ==========================================

export function useDeleteNote(noteId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteNote(apiClient, noteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notesQuery.queryKey }),
  });
}
