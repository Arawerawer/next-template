"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { NoteCard } from "@/features/notes/components/note-card";
import { NotesEmpty } from "@/features/notes/components/notes-empty";
import { notesQuery } from "@/features/notes/queries";

// ==========================================
// 1. 筆記列表
// ==========================================

export function NoteList() {
  const { data: notes } = useSuspenseQuery(notesQuery);

  if (notes.length === 0) {
    return <NotesEmpty />;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </div>
  );
}
