import { type NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env.server";

const API_PREFIX = "/api";

// ==========================================
// 1. 判斷是不是 API 請求
// ==========================================

export function isApiRequest(pathname: string) {
  return pathname.startsWith(`${API_PREFIX}/`);
}

// ==========================================
// 2. 轉給後端
// ==========================================

// /api/notes → <API_URL>/notes，把 cookie 裡的 token 換成 Bearer；沒登入直接回 401，不打後端
export function forwardToApi(request: NextRequest, accessToken: string | undefined) {
  if (!accessToken) {
    return NextResponse.json({ statusCode: 401, message: "Unauthorized" }, { status: 401 });
  }

  // 用 pathname 賦值，不要寫 new URL(path, base)：路徑是 //evil.com 時會連到別的網域，把 token 送出去
  const url = new URL(getServerEnv().API_URL);
  url.pathname = request.nextUrl.pathname.slice(API_PREFIX.length);
  url.search = request.nextUrl.search;

  const headers = new Headers(request.headers);
  headers.set("authorization", `Bearer ${accessToken}`);
  // 後端不處理 cookie；host 要用後端自己的
  headers.delete("cookie");
  headers.delete("host");

  return NextResponse.rewrite(url, { request: { headers } });
}
