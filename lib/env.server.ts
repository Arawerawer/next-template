import "server-only";
import { z } from "zod";

// ==========================================
// 1. Server 環境變數
// ==========================================

const serverEnvSchema = z.object({
  API_URL: z.url(),
});

// 執行時才讀，所以做成函式：Cloudflare 建置時沒有這個變數，寫在檔案頂層會讓 build 失敗
export function getServerEnv() {
  const parsed = serverEnvSchema.safeParse({ API_URL: process.env.API_URL });

  if (!parsed.success) {
    throw new Error(
      `環境變數設定錯誤（本機看 .env.local，部署看 Cloudflare 的 Runtime variables and secrets）：\n${z.prettifyError(parsed.error)}`
    );
  }

  return parsed.data;
}
