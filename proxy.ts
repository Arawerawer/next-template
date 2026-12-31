import { type NextRequest, NextResponse } from "next/server";
import { forwardToApi, isApiRequest } from "@/lib/api/proxy";
import { updateSession } from "@/lib/supabase/proxy";

// ==========================================
// 1. 路由分類
// ==========================================

// 需要登入才能進的路徑（前綴比對）；新增登入後頁面時加在這裡
const protectedPrefixes = ["/notes"];

// 登入後不該再看到的頁面
const authRoutes = ["/login", "/signup"];

// ==========================================
// 2. Proxy
// ==========================================

// 這裡只做樂觀檢查（讀 cookie 裡的 JWT），真正的權限由 Server Component（features/auth/user.ts）和 Nest 把關
export async function proxy(request: NextRequest) {
  const { response, isLoggedIn, accessToken } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (isApiRequest(pathname)) {
    return keepSession(forwardToApi(request, accessToken), response);
  }

  const isProtected = protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !isLoggedIn) {
    return keepSession(NextResponse.redirect(new URL("/login", request.url)), response);
  }

  if (authRoutes.includes(pathname) && isLoggedIn) {
    return keepSession(NextResponse.redirect(new URL("/notes", request.url)), response);
  }

  return response;
}

// ==========================================
// 3. 保留刷新後的 cookie
// ==========================================

// 導頁或轉發 API 時會換成新的 response，丟掉 updateSession 剛寫入的新 token，所以要把 cookie 和 header 複製過去
function keepSession(to: NextResponse, from: NextResponse) {
  from.cookies.getAll().forEach((cookie) => to.cookies.set(cookie));
  ["cache-control", "expires", "pragma"].forEach((key) => {
    const value = from.headers.get(key);
    if (value) to.headers.set(key, value);
  });

  return to;
}

// ==========================================
// 4. 比對路徑
// ==========================================

// 排除靜態檔與圖片，避免每個資源都經過 proxy。
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
