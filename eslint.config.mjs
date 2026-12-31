import { readdirSync } from "node:fs";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// ==========================================
// 1. 依賴方向：app → features → components / lib / hooks
// ==========================================

// 自動讀 features/ 底下的資料夾，新增功能時不用改這裡
const features = readdirSync(new URL("./features", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const restrictedZones = [
  {
    target: ["./components", "./lib", "./hooks"],
    from: ["./features", "./app"],
    message: "共用層不能依賴 features 或 app。",
  },
  {
    target: "./features",
    from: "./app",
    message: "features 不能依賴 app。",
  },
  ...features.map((name) => ({
    target: `./features/${name}`,
    from: "./features",
    except: [`./${name}`],
    message: "功能之間不能互相 import，請在 app/ 的頁面組合。",
  })),
];

// ==========================================
// 2. ESLint 設定
// ==========================================

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        { basePath: import.meta.dirname, zones: restrictedZones },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
