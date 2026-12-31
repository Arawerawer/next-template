"use client";

import { useEffect } from "react";
import { TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

// ==========================================
// 1. 載入失敗
// ==========================================

type NotesErrorProps = {
  error: unknown;
  retry: () => void;
};

export default function NotesError({ error, retry }: NotesErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TriangleAlertIcon />
          </EmptyMedia>
          <EmptyTitle>筆記載入失敗</EmptyTitle>
          <EmptyDescription>可能是網路或伺服器暫時有問題，請再試一次。</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={() => retry()}>重試</Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
