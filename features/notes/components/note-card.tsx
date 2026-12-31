import { PencilIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DeleteNoteDialog } from "@/features/notes/components/delete-note-dialog";
import { NoteFormDialog } from "@/features/notes/components/note-form-dialog";
import type { Note } from "@/features/notes/schemas";

// ==========================================
// 1. 日期格式
// ==========================================

// 時區寫死台灣：正式環境的 server 是 UTC，不指定的話 server 和瀏覽器會算出不同日期
const dateFormatter = new Intl.DateTimeFormat("zh-TW", {
  timeZone: "Asia/Taipei",
  month: "2-digit",
  day: "2-digit",
});

// ==========================================
// 2. 筆記卡片
// ==========================================

export function NoteCard({ note }: { note: Note }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="truncate">{note.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="line-clamp-2 text-sm text-muted-foreground">{note.content}</p>
      </CardContent>
      <CardFooter className="justify-between">
        <span className="text-xs text-muted-foreground">
          {dateFormatter.format(new Date(note.createdAt))}
        </span>
        <div className="flex gap-1">
          <NoteFormDialog note={note}>
            <Button variant="ghost" size="icon-sm" aria-label="編輯">
              <PencilIcon />
            </Button>
          </NoteFormDialog>
          <DeleteNoteDialog note={note} />
        </div>
      </CardFooter>
    </Card>
  );
}
