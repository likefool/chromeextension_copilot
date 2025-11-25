---
description: "Task list for Sidecar LLM POC"
---

# Tasks: Sidecar LLM Content Actions (001-add-sidecar-llm)

**Input**: Design documents from `/specs/001-add-sidecar-llm/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`  

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Initialize repository skeleton for Next.js sidecar and extension packaging in `apps/sidecar-next/` and `extension/`
- [ ] T002 [P] Create `package.json` at repo root with workspaces for `apps/sidecar-next`, `packages/llm`, `packages/storage` and test scripts
- [ ] T003 [P] Add linting/formatting config: `.eslintrc`, `.prettierrc`, `tsconfig.json` in root
- [ ] T004 [P] Add CI config: `.github/workflows/ci.yml` (lint, unit tests, integration smoke)
- [ ] T005 [P] Add dev isolation helpers: `Dockerfile` and `devcontainer.json` (optional)

---

## Phase 2: Foundational (Blocking Prerequisites)

- [ ] T006 Setup extension manifest `extension/manifest.json` (Manifest V3) and basic background/service worker in `extension/background/`
- [ ] T007 [P] Implement `packages/storage` adapter: `packages/storage/src/index.ts` wrapping `chrome.storage` and IndexedDB helpers
- [ ] T008 [P] Implement `packages/llm` adapter: `packages/llm/src/sseClient.ts` and `packages/llm/src/promptTemplates.ts`
- [ ] T009 [P] Create content script to capture selection: `extension/content-scripts/selection.ts`
- [ ] T010 [P] Create background-to-sidecar messaging channel (extension messaging): `extension/messages.ts`
- [ ] T011 [P] Add unit test harness and sample tests in `tests/unit/` (Jest + RTL config)
- [ ] T012 [P] Add integration test harness with Playwright config in `tests/integration/`
 - [X] T037 [P] Add redaction module: `packages/redaction` with core `redact` util, UI preview hooks, and unit tests (MUST for privacy)

---

## Phase 3: User Story 1 - Quick Process Selected Content (Priority: P1) 🎯 MVP

**Goal**: Allow user to select page content, open sidecar, choose operation (Summary), send to LLM (SSE mock), render streaming response, save to history.

**Independent Test**: Manual/automated flow that selects text, opens sidecar, chooses Summary, receives streaming response, and persists History entry.

- [ ] T013 [US1] Create sidecar UI shell in `apps/sidecar-next/src/components/SidecarShell.tsx`
 - [X] T013 [US1] Create sidecar UI shell in `apps/sidecar-next/src/components/SidecarShell.tsx`
 - [X] T014 [US1] Implement selection preview and consent modal in `apps/sidecar-next/src/components/SelectionPreview.tsx`
 - [X] T015 [US1] Implement operation selector (Summary) in `apps/sidecar-next/src/components/OperationSelector.tsx`
 - [X] T016 [US1] Implement SSE mock server for development `tests/mocks/mock-sse-server.js`
- [ ] T017 [US1] Implement LLM call flow wiring in `packages/llm/src/index.ts` (use SSE client)
 - [X] T018 [US1] Render streaming tokens in sidecar: `apps/sidecar-next/src/components/StreamingOutput.tsx`
- [ ] T019 [US1] Persist request/response to history via storage adapter: `packages/storage/src/history.ts`
- [ ] T020 [US1] Expose History view in sidecar: `apps/sidecar-next/src/pages/history.tsx`
- [ ] T021 [US1] Unit tests for prompt composition and storage read/write in `tests/unit/`
- [ ] T022 [US1] Integration test for end-to-end P1 flow (Playwright) in `tests/integration/test_p1_flow.spec.ts`

---

## Phase 4: User Story 2 - Multiple Operations & Prompt Variants (Priority: P2)

**Goal**: Add Detect, Explain, Translate operations and editable prompt templates; OCR support for images.

- [ ] T023 [US2] Add Operation implementations (detect, explain, translate) and templates in `packages/llm/src/promptTemplates.ts`
- [ ] T024 [US2] Add UI for prompt editing in `apps/sidecar-next/src/components/PromptEditor.tsx`
- [ ] T025 [US2] Integrate Tesseract OCR for image selection in `packages/ocr/` and wiring in content scripts
- [ ] T026 [US2] Unit tests for OCR integration and operation behaviors in `tests/unit/`
- [ ] T027 [US2] Integration tests for image OCR → LLM workflows in `tests/integration/`

---

## Phase 5: User Story 3 - History & Re-run (Priority: P3)

**Goal**: Allow users to view, search, and re-run history entries with editable inputs or prompts.

- [ ] T028 [US3] Add History details page `apps/sidecar-next/src/pages/history/[id].tsx`
- [ ] T029 [US3] Implement re-run action wiring and prompt pre-fill in `packages/llm` and UI
- [ ] T030 [US3] Add search/filter for history entries in `apps/sidecar-next/src/components/HistorySearch.tsx`
- [ ] T031 [US3] Integration tests for history re-run flows in `tests/integration/`

---

## Phase N: Polish & Cross-Cutting Concerns

- [ ] T032 [P] Add accessibility improvements and ARIA labels in `apps/sidecar-next/src/components/*`
- [ ] T033 [P] Implement retention & purge policy for history in `packages/storage`
- [ ] T034 [P] Add telemetry hooks (opt-in) and logging around LLM calls in `packages/llm`
- [ ] T035 [P] Documentation updates in `docs/` and `README.md`

---

## Dependencies & Execution Order

- Setup (Phase 1) -> Foundational (Phase 2) -> User Stories (Phase 3+)  
- User stories depend on foundational components (`packages/storage`, `packages/llm`, `extension` wiring)  
- Parallel opportunities: `packages/llm`, `packages/storage`, and UI components can be developed in parallel after foundational setup

---

## Parallel Execution Examples

- Developer A: Implement `packages/llm` SSE client and prompt templates (T008, T017, T023)
- Developer B: Implement `packages/storage` adapter and history store (T007, T019, T033)
- Developer C: Build sidecar UI components (T013, T014, T015, T018)

---

## Implementation Strategy

- MVP first: Complete P1 tasks (Phase 3) after foundational tasks.  
- Deliver increments: After P1 passes integration tests and manual validation, add P2 features (OCR, extra operations), then P3.  
- Keep tasks small and atomic; prefer small PRs for each T###.
