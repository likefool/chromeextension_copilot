# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

POC: 建立一個 Chrome MV3 相容的擴充功能 sidecar，使用 Next.js (TypeScript) 作為 UI/UX 框架，提供使用者在瀏覽頁面選取內容後呼叫遠端 LLM 的能力。支援操作：Summary、Detect、Explain、Translate；LLM 呼叫採用 SSE (Server-Sent Events) 以實作串流回應、UI 顯示處理等待與部分回應。所有請求/回應與使用者偏好（profile）存於瀏覽器延伸儲存（`chrome.storage` / `browser.storage`），History 可在 sidecar 中檢視與重跑。開發遵循憲法（隱私、最小權限、測試優先、LLM 安全）。

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript (>=5.0), Node.js 18+ runtime for build scripts, Next.js 14 (project UI).  
**Primary Dependencies**: Next.js (React), React or Preact, Vite not required (Next build); `webextension-polyfill` for cross-browser APIs; `eventsource`/native fetch streaming helpers for SSE handling; `tesseract.js` optional for OCR POC.  
**Storage**: Browser extension storage (`chrome.storage.local` / `chrome.storage.sync` or `browser.storage`) for profile and history; IndexedDB for larger blobs (if needed).  
**Testing**: Jest + React Testing Library for unit tests; Playwright for integration / UI tests; MSW (Mock Service Worker) or local mock server for LLM responses during tests.  
**Target Platform**: Chromium-based browsers supporting Manifest V3 (Chrome, Edge); WebExtensions compatible where practical.  
**Project Type**: Web + Browser Extension (Next.js front-end served as sidecar UI + extension background/service worker + content scripts).  
**Performance Goals**: Provide visible streaming feedback within 500ms of first chunk arrival; end-to-end interactive response for typical short selections (<1k tokens) within 6s on stable networks.  
**Constraints**: Manifest V3 service worker lifecycle limitations; SSE must be supported by chosen LLM provider; avoid long-lived in-memory page content in background (adhere to privacy).  
**Scale/Scope**: POC focused (single-user per browser instance, history retention configurable).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Gates (derived from `.specify/memory/constitution.md`):

- Privacy & Consent: Any feature accessing page content MUST have explicit consent UI and default PII redaction.  
- Least Privilege: Extension MUST request minimal permissions (declare `activeTab` or host permission only when sidecar active).  
- Test-First: Core logic MUST have unit tests; integration tests required for flows that access page content or call remote LLMs.  
- Secure LLM Integration: Use HTTPS, store API keys securely (not in repo), and require user confirmation for any potentially sensitive sends.  
- UX Quality: Sidecar UI must show loading/streaming indicator and be accessible.

Preliminary evaluation (this plan):

- Privacy & Consent: DESIGN includes explicit consent step before sending selection; requirement PASS (must implement in UI).  
- Least Privilege: DESIGN uses content script injection only when sidecar active; PASS (implementation detail required).  
- Test-First: TESTING strategy specified (Jest + Playwright); PASS (tests must be authored in Phase 1).  
- Secure LLM Integration: DESIGN uses SSE + HTTPS; NEEDS CLARIFICATION: chosen LLM provider must support SSE and streaming protocol.  
- UX Quality: DESIGN mandates streaming indicator; PASS.

Gate status: Proceed to Phase 0 research. Unresolved items (must be resolved in Phase 0 research):

- LLM provider selection and exact SSE protocol compatibility (NEEDS CLARIFICATION).  
- OCR approach (on-device via Tesseract.js vs remote OCR service) and privacy tradeoffs (NEEDS CLARIFICATION).


## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
# [REMOVE IF UNUSED] Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/
```

**Structure Decision**: Use a hybrid repository structure combining a Next.js app for the sidecar UI and extension glue at repository root:

```text
apps/sidecar-next/         # Next.js TypeScript app (UI components, pages for sidecar + history)
extension/                 # Chrome extension files (manifest.json, background service worker, content scripts, icons)
packages/storage/          # storage adapter: wrapper over chrome.storage / browser.storage + IndexedDB helper
packages/llm/              # LLM protocol adapter: SSE client, retry/backoff, prompt templates
tests/                     # unit + integration test harness (jest, playwright configs)
specs/001-add-sidecar-llm/ # specs + plan + artifacts
```

Rationale: Separates UI development from extension packaging; Next.js can be built and its static assets embedded in extension or loaded from local dev server during development. `packages/*` hold shared logic for unit testing.
directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
