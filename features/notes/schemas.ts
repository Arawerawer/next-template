import { z } from "zod";

// ==========================================
// 1. 筆記
// ==========================================

// 照後端 presentation/notes.schemas.ts 寫，後端改了這裡要一起改
export const noteSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  content: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const noteListSchema = z.array(noteSchema);

export type Note = z.infer<typeof noteSchema>;

// ==========================================
// 2. 新增／編輯表單
// ==========================================

// 規則和後端 domain/note.ts 一致，改一邊要改另一邊
export const noteInputSchema = z.object({
  title: z.string().trim().min(1, "請輸入標題").max(100, "標題最多 100 字"),
  content: z.string().max(10_000, "內容最多 10000 字"),
});

export type NoteInput = z.infer<typeof noteInputSchema>;
