import axios from "axios";
import { attachApiErrors } from "@/lib/api/error";

// ==========================================
// 1. 瀏覽器用 axios
// ==========================================

// 打同網域的 /api/*，由 proxy.ts 帶上 token 轉給後端；瀏覽器這邊不碰 token
export const apiClient = axios.create({
  baseURL: "/api",
  adapter: "fetch",
  timeout: 15_000,
});

attachApiErrors(apiClient);
