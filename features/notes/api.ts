import type { AxiosInstance } from "axios";
import { noteListSchema, noteSchema, type NoteInput } from "@/features/notes/schemas";

// ==========================================
// 1. 列出自己的筆記
// ==========================================

// server 和瀏覽器共用，差別只在傳進來的 axios
export async function fetchNotes(http: AxiosInstance) {
  const { data } = await http.get<unknown>("/notes");
  return noteListSchema.parse(data);
}

// ==========================================
// 2. 新增
// ==========================================

export async function createNote(http: AxiosInstance, input: NoteInput) {
  const { data } = await http.post<unknown>("/notes", input);
  return noteSchema.parse(data);
}

// ==========================================
// 3. 編輯
// ==========================================

export async function updateNote(http: AxiosInstance, id: string, input: NoteInput) {
  const { data } = await http.patch<unknown>(`/notes/${id}`, input);
  return noteSchema.parse(data);
}

// ==========================================
// 4. 刪除
// ==========================================

export async function deleteNote(http: AxiosInstance, id: string) {
  await http.delete(`/notes/${id}`);
}
