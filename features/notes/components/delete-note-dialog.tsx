"use client";

import { useState } from "react";
import { CircleAlertIcon, Trash2Icon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useDeleteNote } from "@/features/notes/mutations";
import type { Note } from "@/features/notes/schemas";
import { toErrorMessage } from "@/lib/api/error";

// ==========================================
// 1. 刪除確認
// ==========================================

export function DeleteNoteDialog({ note }: { note: Note }) {
  const [open, setOpen] = useState(false);
  const deleteNote = useDeleteNote(note.id);

  function handleOpenChange(nextOpen: boolean) {
    // 清掉上次失敗的訊息
    if (nextOpen) deleteNote.reset();
    setOpen(nextOpen);
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="刪除">
          <Trash2Icon />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>確定要刪除「{note.title}」嗎？</AlertDialogTitle>
          <AlertDialogDescription>刪除後無法復原。</AlertDialogDescription>
        </AlertDialogHeader>
        {deleteNote.isError && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{toErrorMessage(deleteNote.error)}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          {/* 不用 AlertDialogAction：它一按就關窗，看不到失敗訊息 */}
          <Button
            variant="destructive"
            disabled={deleteNote.isPending}
            onClick={() => deleteNote.mutate(undefined, { onSuccess: () => setOpen(false) })}
          >
            {deleteNote.isPending && <Spinner />}
            刪除
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
