# 部署到 Cloudflare Workers

clone 這個模板開新專案時，照這份從零開通：GitHub 推上 `main` 就自動部署到 Cloudflare Workers。全程在 Cloudflare 網頁後台操作。

部署工具是 [OpenNext](https://opennext.js.org/cloudflare)（`@opennextjs/cloudflare`），搭配 Workers Builds 的 Git 自動部署。

下面用到的代稱，開始前先記下來：

| 代稱 | 意思 | 例子 |
|---|---|---|
| `<專案名稱>` | GitHub repo 名稱，也當 Worker 名稱 | `next-template` |
| `<GitHub帳號>` | GitHub 帳號 | `Arawerawer` |
| `<SUPABASE_URL>` | `.env.local` 裡的 `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `<SUPABASE_KEY>` | `.env.local` 裡的 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` |

---

## 0. 開始前確認

- **改 Worker 名稱**：`wrangler.jsonc` 的 `name` 和 `services[0].service` 都改成 `<專案名稱>`，兩個要一樣。
  - 不改的話，新專案的部署會蓋掉舊專案的 Worker。
- `lib/site.ts` 的網站名稱改成新專案的。
- 本機是 Node **26.13.1**、npm **11.20.0**（`nvm use 26.13.1` 後用 `node -v`、`npm -v` 確認）。版本不對的話，`npm install` 會報錯，或產生 Cloudflare 裝不起來的 lockfile。
- 程式碼已推上 GitHub 的 `main`。
- 本機 `.env.local` 已經填好，而且 `npm run dev` 能登入。

---

## 1. 建 Worker、接上 GitHub

1. Cloudflare 後台 → **Workers & Pages** →「Create」→「Import a repository」。
2. 第一次用要連結 GitHub：
   - 安裝「Cloudflare Workers and Pages」GitHub App。
   - 選「**Only select repositories**」，**只勾 `<專案名稱>`**。
   - 之前裝過的話，到 GitHub 的 Settings → Applications → Cloudflare Workers and Pages → Configure，把新 repo 加進去。
3. 選 `<GitHub帳號>/<專案名稱>`。

---

## 2. 建置設定

| 欄位 | 填什麼 |
|---|---|
| Project name | `<專案名稱>`（和 `wrangler.jsonc` 的 `name` 一樣） |
| Production branch | `main` |
| Build command | `npx @opennextjs/cloudflare build` |
| Deploy command | `npx @opennextjs/cloudflare deploy` |
| Preview command（建好後在 Settings 改叫 Version command） | `npx @opennextjs/cloudflare upload`（只有非 `main` 分支的預覽部署會用到） |

Cloudflare 後台不用設 Node 和 npm 版本：它會讀 `.node-version` 和 `package.json` 的 `packageManager`，自動用和本機一樣的版本。

---

## 3. 環境變數

建立頁面上的「Variables and secrets」，類型選「Variable」：

| 名稱 | 值 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `<SUPABASE_URL>` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `<SUPABASE_KEY>` |

之後要改，到 Settings → Build 區塊裡的「Variables and secrets」。

設好後按「Deploy」。

---

## 4. 後端網址（執行時變數）

`API_URL` 是執行時才讀，不能和上面的建置變數放在一起。沒設的話，網站能開、能登入，但 `/notes` 會顯示載入失敗。

1. Settings → Build → Deploy command 改成 `npx @opennextjs/cloudflare deploy -- --keep-vars`。
   - 不加 `--keep-vars` 的話，每次部署都會把後台設的變數清掉。
2. Settings **最上面**的「Runtime variables and secrets」→「Add variable」：
   - 環境：只勾 Production
   - Key：`API_URL`
   - Value：後端的正式網址（`https://` 開頭，結尾不加 `/`）
   - Secret：不用勾
3. 按「Add variable and deploy」，等一分鐘生效。

**不要加到 Build 區塊裡的「Variables and secrets」**：那個只有建置時讀得到，加了沒有作用。看得到 `NEXT_PUBLIC_*` 的那個就是 Build 的。

加完後跳出黃色提醒，要你更新 `wrangler.jsonc`，可以直接關掉：第 1 步的 `--keep-vars` 已經處理了。

---

## 5. 等建置、驗證

1. 建置大約 2～4 分鐘，在 Worker 的「Deployments」可以看 log。
2. log 開頭要看到 `nodejs@26.13.1, npm@11.20.0`，代表版本有切對。
3. 網址是 `https://<專案名稱>.<你的帳號子網域>.workers.dev`，打開確認：
   - 首頁正常顯示。
   - 能註冊、登入，登入後進得了 `/notes`，沒有顯示「筆記載入失敗」。
   - 登出後打 `/notes` 會被導到 `/login`。
4. 把網址填進工作區 `CLAUDE.md` 的「共用資源」和 `CLAUDE.md`「部署」。

之後每次推上 `main` 都會自動重新部署。

---

## 常見問題

| 狀況 | 處理 |
|---|---|
| `npm ci` 報 `Missing: diff@9.0.0` | lockfile 和 Cloudflare 的 npm 版本不一致：確認 `packageManager` 是 `npm@11.20.0`，本機用同一版重新 `npm install` 再推 |
| 建置時環境變數驗證失敗 | `NEXT_PUBLIC_*` 放錯地方，要放 Settings → Build 區塊裡的「Variables and secrets」 |
| 部署後每頁 500，log 有 `Worker hung` | `next.config.ts` 的 `cacheComponents` 被打開了，OpenNext 修好前先關閉（見 `CLAUDE.md`「部署」） |
| `/notes` 顯示「筆記載入失敗」 | 看 Settings 最上面的「Runtime variables and secrets」有沒有 `API_URL`：沒有的話，是加錯到 Build 區塊，或被部署清掉（第 4 步） |
| 部署失敗，說 Worker 太大 | 免費方案單一 Worker 上限 3 MiB（gzip 後），付費方案 10 MiB |
| 部署後舊專案的網站變了 | `wrangler.jsonc` 的 `name` 沒改，蓋到舊 Worker |
