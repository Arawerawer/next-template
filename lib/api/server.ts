import "server-only";
import axios from "axios";
import { attachApiErrors } from "@/lib/api/error";
import { getServerEnv } from "@/lib/env.server";
import { createClient } from "@/lib/supabase/server";

// ==========================================
// 1. Server 用 axios
// ==========================================

// 帶使用者的 token 直接打後端；每個請求各建一個，不要共用，否則會用到別人的 token
export async function createServerApi() {
  const supabase = await createClient();
  // 這裡只是取出 token 轉交，驗證由後端做；要判斷身分請用 getCurrentUser()
  const { data } = await supabase.auth.getSession();

  const http = axios.create({
    baseURL: getServerEnv().API_URL,
    // Cloudflare Workers 沒有 Node 的 http，要用 fetch
    adapter: "fetch",
    timeout: 15_000,
    headers: data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {},
  });

  attachApiErrors(http);
  return http;
}
