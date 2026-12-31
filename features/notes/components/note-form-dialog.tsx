"use client";

import { useState } from "react";
import { CircleAlertIcon } from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useSaveNote } from "@/features/notes/mutations";
import { type Note, noteInputSchema } from "@/features/notes/schemas";
import { toErrorMessage } from "@/lib/api/error";

// ==========================================
// 1. 新增／編輯筆記 Dialog
// ==========================================

type NoteFormDialogProps = {
  // 有傳 note 就是編輯模式
  note?: Note;
  // 觸發按鈕
  children: React.ReactNode;
};

export function NoteFormDialog({ note, children }: NoteFormDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{note ? "編輯筆記" : "新增筆記"}</DialogTitle>
          <DialogDescription>{note ? "修改後按儲存。" : "寫下標題和內容。"}</DialogDescription>
        </DialogHeader>
        {/* 關閉時會卸載，下次打開就是乾淨的表單 */}
        <NoteForm note={note} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

// ==========================================
// 2. 表單
// ==========================================

type FieldErrors = { title?: string[]; content?: string[] };

function NoteForm({ note, onSaved }: { note?: Note; onSaved: () => void }) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const saveNote = useSaveNote(note?.id);
  const titleError = fieldErrors.title?.[0];
  const contentError = fieldErrors.content?.[0];

  // 用 onSubmit 不用 action：action 送出後會清空表單，儲存失敗時使用者打的字會不見
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // 按 Enter 送出不受按鈕 disabled 影響，要另外擋，避免重複新增
    if (saveNote.isPending) return;

    const parsed = noteInputSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget))
    );
    if (!parsed.success) {
      setFieldErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }

    setFieldErrors({});
    saveNote.mutate(parsed.data, { onSuccess: onSaved });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6">
      <FieldGroup>
        {saveNote.isError && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{toErrorMessage(saveNote.error)}</AlertDescription>
          </Alert>
        )}
        <Field data-invalid={Boolean(titleError)}>
          <FieldLabel htmlFor="note-title">標題</FieldLabel>
          <Input
            id="note-title"
            name="title"
            defaultValue={note?.title}
            aria-invalid={Boolean(titleError)}
          />
          <FieldError>{titleError}</FieldError>
        </Field>
        <Field data-invalid={Boolean(contentError)}>
          <FieldLabel htmlFor="note-content">內容</FieldLabel>
          <Textarea
            id="note-content"
            name="content"
            rows={6}
            className="max-h-80"
            defaultValue={note?.content}
            aria-invalid={Boolean(contentError)}
          />
          <FieldError>{contentError}</FieldError>
        </Field>
      </FieldGroup>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            取消
          </Button>
        </DialogClose>
        <Button type="submit" disabled={saveNote.isPending}>
          {saveNote.isPending && <Spinner />}
          儲存
        </Button>
      </DialogFooter>
    </form>
  );
}
