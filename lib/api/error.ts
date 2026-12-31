import { type AxiosInstance, isAxiosError } from "axios";
import { z } from "zod";

// ==========================================
// 1. API 錯誤
// ==========================================

export class ApiError extends Error {
  constructor(
    message: string,
    // 沒有回應（斷線、逾時）時是 undefined
    readonly status?: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ==========================================
// 2. 把 axios 錯誤轉成 ApiError
// ==========================================

// 後端錯誤格式：{ statusCode, message, error }，驗證錯誤的 message 是字串陣列
const errorBodySchema = z.object({
  message: z.union([z.string(), z.array(z.string())]),
});

// AxiosError 會帶著整包 request 設定（含 Bearer token），直接丟出去會被印進 log，所以一律轉掉
export function attachApiErrors(http: AxiosInstance) {
  http.interceptors.response.use(undefined, (error: unknown) => {
    if (!isAxiosError(error)) throw error;

    const body = errorBodySchema.safeParse(error.response?.data);
    const message = body.success ? [body.data.message].flat().join("、") : error.message;

    throw new ApiError(message, error.response?.status);
  });
}

// ==========================================
// 3. 給使用者看的訊息
// ==========================================

export function toErrorMessage(error: unknown) {
  const status = error instanceof ApiError ? error.status : undefined;

  if (status === 401) return "登入已過期，請重新登入";
  // 4xx 是後端給使用者的說明；其他（5xx、斷線、逾時）是技術訊息，不直接顯示
  if (error instanceof ApiError && status && status < 500) return error.message;
  return "發生錯誤，請稍後再試";
}
