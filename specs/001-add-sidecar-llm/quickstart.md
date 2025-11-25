# Quickstart: Sidecar LLM POC (Developer)

1. Install dependencies (project-local, no global installs)

Use project-local install so不會影響全域環境。建議使用 `npm ci` 或使用 `npx`/`pnpm` 以避免全域安裝：

```bash
# 在專案根目錄
npm ci
# 或：用 npx 臨時執行 pnpm（不需全域安裝 pnpm）
npx -y pnpm install
```

2. Run dev server for sidecar UI (isolated options)

選項 A — **本機、但不影響全域（使用本地 node_modules）**：安裝相依套件到 `node_modules`，執行 `npm run dev`，所有相依只留在專案資料夾。

```bash
# 在專案根目錄
npm ci
# 啟動 sidecar dev（進入 sidecar app 資料夾）
cd apps/sidecar-next
npm run dev
```

選項 B — **Docker (推薦，完全隔離於本機)**：在容器內執行開發流程，專案資料夾會以 volume 掛載到容器內，開發環境與相依套件都維持在容器中。

```bash
# 啟動一次性 container，將 3000 埠轉發到本機
docker run --rm -it \
	-p 3000:3000 \
	-v "$PWD":/workspace \
	-w /workspace \
	node:18-bullseye \
	bash -lc "npm ci && cd apps/sidecar-next && npm run dev -- -H 0.0.0.0"
```

重要：不要使用 `npm install -g` 或在全域安裝 CLI。如果要使用工具（如 pnpm、playwright），用 `npx`/`npm exec` 或專案 `devDependencies` 裡的 script，範例如下：

```bash
# 使用本地安裝的工具（不需全域安裝）
npx playwright test
# 或
npm exec -- playwright test
```

3. Load extension in Chrome (Developer mode)

- 在開發中可採用兩種方式：
	- 開發模式 (快速)：啟動 Next.js dev server（選項 A 或 B），並在 `extension/manifest.json` 中允許 `http://localhost:3000` 作為資源來源（僅限開發），然後載入未封裝的延伸功能；
	- 打包測試（真實封裝）：執行 build，將靜態輸出放入 `extension/` 的相對路徑，再於 Chrome 的擴充功能頁以「載入未封裝延伸功能」載入 `extension/`。

4. Run tests (isolated)

```bash
# 使用本地安裝的測試指令
npm test
npm run test:integration
```
