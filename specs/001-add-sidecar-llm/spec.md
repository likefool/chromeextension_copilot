```markdown
# Feature Specification: Sidecar LLM Content Actions

**Feature Branch**: `001-add-sidecar-llm`  
**Created**: 2025-11-20  
**Status**: Draft  
**Input**: User description: "a POC function that user select part of content in a web page, select triggering extension to UI, and select operation: summary, detect, explain, translation with specific prompts to LLM to process the selected content. display LLM result in the sidecar UI. the input (selected content and operation) and output (LLM's response) are stored in browser storage and can be visited as calling history."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Quick Process Selected Content (Priority: P1)

User selects a portion of page content (text or image OCR), opens the extension sidecar UI, chooses an operation (Summary, Detect, Explain, Translate), and triggers processing. The sidecar displays the LLM response inline; the request and response are stored in browser storage and visible in a History view.

**Why this priority**: Core MVP delivering immediate user value by letting users quickly analyze page content with minimal friction.

**Independent Test**: Select text on a page, open sidecar, choose "Summary", trigger processing; assert that:
- The sidecar shows a loading state then displays a non-empty summary;
- The request (input text + operation) and response are saved in `chrome.storage` and visible in History view.

**Acceptance Scenarios**:
1. **Given** user selects text and opens the sidecar, **When** user picks "Summary" → **Then** LLM result is shown in the sidecar and an entry is created in History.
2. **Given** user selects text but denies sending content to remote LLM, **When** user cancels consent → **Then** no request is sent and no history entry is created.

---

### User Story 2 - Multiple Operations & Prompt Variants (Priority: P2)

User can choose among operations (Summary, Detect, Explain, Translate) and optionally edit the prompt template before sending. For images, allow OCR extraction and treat extracted text as input.

**Why this priority**: Adds flexibility and supports broader use-cases (translation, detection, explanation).

**Independent Test**: Use a sample paragraph, choose "Translate" and set language target, trigger; assert translation appears and is stored.

**Acceptance Scenarios**:
1. **Given** selected text and chosen operation "Translate" with target language "zh-TW", **When** triggered → **Then** translated text is displayed and stored.

---

# Feature Specification: Sidecar LLM Content Actions

**Feature Branch**: `001-add-sidecar-llm`
**Created**: 2025-11-20
**Status**: Draft
**Input**: User description: "a POC function that user select part of content in a web page, select triggering extension to UI, and select operation: summary, detect, explain, translation with specific prompts to LLM to process the selected content. display LLM result in the sidecar UI. the input (selected content and operation) and output (LLM's response) are stored in browser storage and can be visited as calling history."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Quick Process Selected Content (Priority: P1)

User selects a portion of page content (text or image OCR), opens the extension sidecar UI, chooses an operation (Summary, Detect, Explain, Translate), and triggers processing. The sidecar displays the LLM response inline; the request and response are stored in browser storage and visible in a History view.

**Why this priority**: Core MVP delivering immediate user value by letting users quickly analyze page content with minimal friction.

**Independent Test**: Select text on a page, open sidecar, choose "Summary", trigger processing; assert that:
- The sidecar shows a loading state then displays a non-empty summary;
- The request (input text + operation) and response are saved in browser storage (extension storage) and visible in History view.

**Acceptance Scenarios**:
1. **Given** user selects text and opens the sidecar, **When** user picks "Summary" → **Then** LLM result is shown in the sidecar and an entry is created in History.
2. **Given** user selects text but denies sending content to remote LLM, **When** user cancels consent → **Then** no request is sent and no history entry is created.

---

### User Story 2 - Multiple Operations & Prompt Variants (Priority: P2)

User can choose among operations (Summary, Detect, Explain, Translate) and optionally edit the prompt template before sending. For images, allow OCR extraction and treat extracted text as input.

**Why this priority**: Adds flexibility and supports broader use-cases (translation, detection, explanation).

**Independent Test**: Use a sample paragraph, choose "Translate" and set language target, trigger; assert translation appears and is stored in browser storage (extension storage).

**Acceptance Scenarios**:
1. **Given** selected text and chosen operation "Translate" with target language "zh-TW", **When** triggered → **Then** translated text is displayed and stored.

---

### User Story 3 - History & Re-run (Priority: P3)

User visits History in the sidecar, inspects previous requests/responses, and can re-run an entry (optionally editing input or prompt) to re-send to the LLM.

**Why this priority**: Enhances usability and repeatability for workflows.

**Independent Test**: After performing at least one operation, open History, click an entry's "Re-run" → assert that input is pre-filled and a new request is issued and stored in browser storage (extension storage).

**Acceptance Scenarios**:
1. **Given** history contains entries, **When** user re-runs an entry → **Then** a new history item is created with timestamp and new result.

---

### Edge Cases

- Selected content is empty (should disable operations or show error).  
- LLM API failure or network error (sidecar shows error state and retries are allowed).  
- Selected content contains PII (redaction policy applies; user must confirm sending).  
- Large selection (truncate preview, allow user to confirm full send or send excerpt).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow the user to select content on any web page and open the extension sidecar to act on the selection.
- **FR-002**: System MUST support operations: Summary, Detect (entity/sentiment), Explain, Translate, each mapped to a specific LLM prompt template.
- **FR-003**: System MUST request explicit user consent before sending selected content to a remote LLM; default behavior: redact PII unless user overrides.
- **FR-004**: System MUST display LLM responses in the sidecar UI with clear attribution and timing metadata.
- **FR-005**: System MUST persist request/response history in browser storage (extension storage) and expose a History view in the sidecar.
- **FR-006**: System MUST allow re-run of history entries with editable prompt or input.
- **FR-007**: System MUST support OCR for images when user selects image and requests text-based operations.
- **FR-008**: System MUST have unit tests for content selection, storage read/write, and prompt composition logic.
- **FR-009**: System MUST have integration/UI tests that verify sidecar open, selection flow, LLM invocation (mocked), and history persistence (using headless browser-based integration tests in CI).

*Notes on unclear items (assumptions documented in Assumptions section below)*

### Key Entities

- **Selection**: { type: "text" | "image", contentPreview: string, fullContent?: string, sourceUrl, timestamp }
- **Operation**: { id: string (summary|detect|explain|translate), promptTemplate: string, params?: object }
- **LLMRequest**: { selectionId, operationId, prompt, redactionApplied: boolean, consentGiven: boolean, timestamp }
- **LLMResponse**: { requestId, output: string, modelMeta?: object, timestamp }
- **HistoryEntry**: { id, request: LLMRequest, response: LLMResponse }

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: P1 Flow Completion — 95% of manual P1 test runs (select → Summary) return a rendered response in under 6 seconds in a stable network environment (mock LLM is allowed during CI).
- **SC-002**: Consent Enforcement — 100% of attempts to send content without explicit consent are blocked in automated tests.
- **SC-003**: Persistence Reliability — 99% of store-and-retrieve operations for history entries succeed under normal browser conditions.
- **SC-004**: Test Coverage — Unit tests cover at least 70% of core logic (prompt composition, storage layer, consent checks); integration tests cover primary flows (P1).

## Assumptions

- LLM provider supports simple prompt-based requests and returns text responses.  
- API keys/tokens are provisioned and will be stored securely (developer must configure in runtime/CI secrets).  
- The POC targets Chromium-based browsers supporting Manifest V3 and extension storage APIs (e.g., `chrome.storage` / `browser.storage`).  
- OCR can be implemented via a third-party service or an in-browser OCR library for POC; prefer on-device or minimized uploads per privacy rules.

---

**Spec ready for planning**: SUCCESS


## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: System MUST [specific capability, e.g., "allow users to create accounts"]
- **FR-002**: System MUST [specific capability, e.g., "validate email addresses"]  
- **FR-003**: Users MUST be able to [key interaction, e.g., "reset their password"]
- **FR-004**: System MUST [data requirement, e.g., "persist user preferences"]
- **FR-005**: System MUST [behavior, e.g., "log all security events"]

*Example of marking unclear requirements:*

- **FR-006**: System MUST authenticate users via [NEEDS CLARIFICATION: auth method not specified - email/password, SSO, OAuth?]
- **FR-007**: System MUST retain user data for [NEEDS CLARIFICATION: retention period not specified]

### Key Entities *(include if feature involves data)*

- **[Entity 1]**: [What it represents, key attributes without implementation]
- **[Entity 2]**: [What it represents, relationships to other entities]

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: [Measurable metric, e.g., "Users can complete account creation in under 2 minutes"]
- **SC-002**: [Measurable metric, e.g., "System handles 1000 concurrent users without degradation"]
- **SC-003**: [User satisfaction metric, e.g., "90% of users successfully complete primary task on first attempt"]
- **SC-004**: [Business metric, e.g., "Reduce support tickets related to [X] by 50%"]
