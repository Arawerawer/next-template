# next-template

前後端分離專案的 Next.js 前端模板，目標是 clone 下來就能靠 AI 快速切版，並部署到 Cloudflare。

---

## 技術棧

- Next.js 16（App Router；`cacheComponents` 因 OpenNext 相容性問題暫時關閉）
- React 19、TypeScript
- Tailwind CSS 4
- shadcn/ui（Radix、Vega 風格，已安裝全部元件）
- Supabase Auth（`@supabase/ssr`，token 存 HttpOnly cookie）、zod
- axios、TanStack Query（串接後端 API）

---

## 檔案結構

```
next-template/
├── app/                      # App Router 路由
│   ├── layout.tsx            # 根 layout（字型、全域樣式、metadata）
│   ├── (marketing)/          # 行銷頁（header + footer）
│   │   ├── layout.tsx
│   │   └── page.tsx          # /
│   ├── (auth)/               # 登入、註冊（置中卡片版型）
│   │   ├── layout.tsx
│   │   ├── login/page.tsx    # /login
│   │   └── signup/page.tsx   # /signup
│   ├── (app)/                # 登入後頁面（proxy.ts 擋未登入）
│   │   ├── _components/      # 只有這個版型用到的元件（app-header）
│   │   ├── layout.tsx
│   │   └── notes/            # /notes：筆記 CRUD（page、loading、error）
│   ├── globals.css           # Tailwind 與 shadcn 主題色 CSS 變數
│   └── favicon.ico
├── features/                 # 一個功能一個資料夾，功能之間不互相 import
│   ├── auth/
│   │   ├── components/       # 登入、註冊表單、使用者選單（登出）
│   │   ├── actions.ts        # 登入、註冊、登出 Server Action
│   │   ├── schemas.ts        # 登入、註冊表單 zod 規則
│   │   └── user.ts           # getCurrentUser()：取得目前使用者，沒登入導到 /login
│   └── notes/
│       ├── components/       # 筆記卡片、新增／編輯 Dialog、刪除確認
│       ├── api.ts            # 呼叫後端的函式（server 和瀏覽器共用）
│       ├── queries.ts        # TanStack Query 的 queryOptions
│       ├── mutations.ts      # 新增、編輯、刪除的 hooks
│       └── schemas.ts        # 筆記和表單的 zod schema 與型別
├── components/               # 跨功能共用元件，不含商業邏輯
│   ├── ui/                   # shadcn 產生的元件（勿大改，自訂元件放 components/ 其他資料夾）
│   ├── site/                 # Logo、行銷頁 header、footer
│   ├── theme/                # ThemeProvider、亮暗切換按鈕
│   └── query-provider.tsx    # TanStack Query Provider（放在 (app) layout）
├── hooks/                    # 跨功能共用 React hooks（client 端）
│   ├── use-mobile.ts         # 判斷是否為手機寬度
│   └── use-highlighted-code.ts  # 程式碼區塊語法上色
├── lib/                      # 跨功能共用、非畫面的程式碼
│   ├── site.ts               # 網站名稱、標語、描述（開新專案改這裡）
│   ├── env.ts                # 公開環境變數 zod 驗證（缺值時直接報錯）
│   ├── env.server.ts         # 只給 server 的環境變數（後端網址）
│   ├── api/
│   │   ├── client.ts         # 瀏覽器用 axios（打 /api/*）
│   │   ├── server.ts         # server 用 axios（帶 Bearer 直接打後端）
│   │   ├── proxy.ts          # proxy.ts 用：把 /api/* 轉給後端
│   │   └── error.ts          # ApiError：統一錯誤格式
│   ├── supabase/
│   │   ├── server.ts         # Server Component / Server Action 用的 Supabase client
│   │   └── proxy.ts          # proxy.ts 用：刷新 token、判斷是否登入
│   ├── utils.ts              # cn()：合併 Tailwind class
│   └── highlighter.tsx       # shiki 語法上色設定
├── public/                   # 靜態檔案
│   └── _headers              # Cloudflare 靜態檔快取標頭
├── proxy.ts                  # 請求前置處理：刷新 token、登入導頁、/api/* 轉 Bearer
├── components.json           # shadcn CLI 設定
├── next.config.ts            # Next 設定（cacheComponents 開關、Tailwind turbopack loader、OpenNext dev）
├── open-next.config.ts       # OpenNext 設定（快取策略）
├── wrangler.jsonc            # Cloudflare Worker 設定（名稱、相容性旗標）
├── DEPLOY.md                 # Cloudflare Workers 從零開通步驟
├── .env.example              # 環境變數範本（複製成 .env.local 後填值）
├── .dev.vars.example         # 本機 preview 用的 Worker 變數範本（複製成 .dev.vars）
├── .npmrc                    # engine-strict：npm 版本不符時拒絕安裝
├── .node-version             # Node 版本（Cloudflare Workers Builds 照這個檔案切換）
├── eslint.config.mjs         # ESLint 設定，含資料夾依賴方向檢查
├── tsconfig.json             # 路徑別名 @/* → 專案根目錄
├── AGENTS.md                 # Next 自動產生的 AI 規則
└── CLAUDE.md                 # Claude Code 專案說明
```

---

## 開發環境

- Node **26.13.1**、npm **11.20.0**（Node 26.13.1 內建的 npm，不要另外升級）。
- 用 nvm 的話：`nvm install 26.13.1` → `nvm use 26.13.1`。
- Node 版本寫在 `.node-version`，Cloudflare 部署時也用同一版。
- npm 版本寫死在 `package.json`（`packageManager`、`engines`），版本不符時 `npm install` 會直接報錯。原因是 npm 11 以後產生的 `package-lock.json`，Cloudflare 部署時的 `npm ci` 可能不接受。

### 升級 Node / npm 版本

**1. 切換版本**

```bash
nvm install <新版本>
nvm use <新版本>
npm -v        # 記下顯示的 npm 版本，下一步要用
```

**2. 改三個地方**

| 檔案 | 改成 |
|---|---|
| `.node-version` | `<新版本>` |
| `package.json` → `packageManager` | `"npm@<npm -v 的版本>"` |
| `package.json` → `engines.npm` | `"<npm -v 的版本>"` |

**3. 重裝套件**

```bash
rm -r node_modules
npm install
npm ci --dry-run --ignore-scripts    # 沒報錯才繼續
```

**4. 推上去確認**

commit、push 後，看 Cloudflare build log：

- 開頭：`Detected the following tools from environment: npm@<新版>, nodejs@<新版>`
- 結尾：`Success! Build completed.`

**5. 其他電腦**

```bash
nvm install <新版本>
nvm use <新版本>
```

---

## 環境變數

1. 複製 `.env.example` 成 `.env.local`。
2. 到 Supabase 後台 → Connect（或 Project Settings → API Keys）取得 Project URL 和 publishable key 填進去。
3. 只放 publishable key，**secret key（`sb_secret_`）不要放進這個專案**。
4. `API_URL` 填後端網址，本機是 `http://localhost:3001`，後端也要開著。

Supabase 後台建議設定：

- Authentication → Sign In / Providers → Email：目前範例沒做 email 驗證 callback，「Confirm email」要關閉。
- 建立專案時，「Grant API access to new tables automatically」取消勾選、「Enable RLS on new tables automatically」勾選（資料一律走 Nest，不讓 publishable key 直接讀寫資料表）。

---

## 常用指令

```bash
npm install          # 安裝套件
npm run dev          # 開發伺服器 http://localhost:3000
npm run lint         # ESLint
npx tsc --noEmit     # 型別檢查
npx shadcn@latest add <元件名>   # 新增 shadcn 元件或 block
npm run preview      # 用 Workers runtime 在本機跑建置結果
npm run deploy       # 從本機建置並部署到 Cloudflare（建議改用 Git 自動部署）
```

---

## 部署到 Cloudflare Workers

使用 [OpenNext](https://opennext.js.org/cloudflare)（`@opennextjs/cloudflare`）＋ Workers Builds Git 自動部署，推上 `main` 就會自動部署。

從零開通的步驟照 [DEPLOY.md](DEPLOY.md)。
