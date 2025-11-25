<!--
Sync Impact Report

- Version change: [CONSTITUTION_VERSION] -> 0.1.0
- Modified principles:
	- [PRINCIPLE_1_NAME] -> I. User Privacy & Consent
	- [PRINCIPLE_2_NAME] -> II. Least Privilege & Permission Minimization
	- [PRINCIPLE_3_NAME] -> III. Test-First & Verifiable Quality
	- [PRINCIPLE_4_NAME] -> IV. Secure LLM Integration
	- [PRINCIPLE_5_NAME] -> V. UX Quality & Maintainable Architecture
- Added sections:
	- Additional Constraints (Chrome MV3, TypeScript, chrome.storage)
	- Development Workflow (PR gates, CI, versioning policy)
- Removed sections: none
- Templates requiring updates:
	- .specify/templates/plan-template.md -> ⚠ pending (Constitution Check references; manual review recommended)
	- .specify/templates/spec-template.md -> ⚠ pending (Requirements & testing alignment)
	- .specify/templates/tasks-template.md -> ⚠ pending (Task categories: add UI & LLM tasks)
- Follow-up TODOs:
	- TODO(RATIFICATION_DATE): Project needs an official ratification date and approver list.
	- Update templates listed above to include the new mandatory gates.
-->

# Alike BrowserExtension Copilot Constitution

## Core Principles

### I. User Privacy & Consent
The extension MUST minimize data collection and MUST obtain explicit, informed consent before accessing any browsing content (text or images). All access actions MUST be visible to the user (UI affordance) and revocable at any time. Data used for remote LLM calls MUST be redacted for PII by default and only sent when the user explicitly authorizes the operation.

### II. Least Privilege & Permission Minimization
The extension MUST request the minimum browser permissions necessary for a feature to function. Content script injection or page access MUST occur only when the sidecar UI is active and the user enables capture for the current domain or page. Background services MUST not hold persistent page content unless expressly consented to.

### III. Test-First & Verifiable Quality (NON-NEGOTIABLE)
Core logic and transformation functions MUST have unit tests that run locally and in CI. Integration tests MUST verify UI flows (sidecar open, content capture, LLM invocation, response rendering). Tests are written before implementation (or recorded as failing contracts) and MUST be part of pull-requests for feature delivery.

### IV. Secure LLM Integration
All remote LLM interactions MUST use authenticated, encrypted connections (HTTPS + API keys / tokens stored securely). Input to LLMs MUST follow a redaction policy that removes or obfuscates sensitive user data unless the user provides explicit consent. Remote responses that produce actions (e.g., page edits) MUST present the proposed change to the user for final approval.

### V. UX Quality & Maintainable Architecture
The sidecar UI MUST be built with a standard web stack (TypeScript + React or Preact preferred) and MUST follow accessibility best practices (keyboard navigable, ARIA labels). The codebase MUST be modular (UI, content capture, processing, LLM integration, storage) to allow independent testing and reuse. Browser storage MUST use the platform-standard APIs (e.g., `chrome.storage.sync` / `chrome.storage.local`) as the first-choice persistence mechanisms.

## Additional Constraints
- Manifest & runtime: Target Chrome Manifest V3 and follow WebExtensions compatibility where practical.
- Language & tooling: Codebase SHOULD use TypeScript for safety; linting (`eslint`) and formatting (`prettier`) MUST be enforced in CI.
- Storage: Use `chrome.storage` (sync when appropriate, local for larger blobs). Avoid storing raw page content indefinitely; implement retention and purge policies.
- Images: Image capture MUST be explicit; image data sent to remote LLMs MUST be minimized (thumbnails / OCR text preferred) and consented.
- Permissions transparency: All requested permissions MUST be documented in the extension's README and in the UI permissions settings panel.

## Development Workflow
- Branching: Feature branches per `speckit` plan (e.g., `feat/sidecar-llm`).
- Code review: Every PR MUST have at least one approver and pass CI checks (lint, unit tests, integration tests for changed UI flows).
- Testing: Unit tests for logic in `tests/unit/`; integration/UI tests in `tests/integration/` using a headless browser (e.g., Playwright).
- Release & versioning: Follow semantic versioning for the constitution and the extension release. Changes that add new non-breaking principles or sections require a MINOR bump; clarifications or wording-only fixes require a PATCH; removals or breaking governance changes require a MAJOR bump.

## Governance

Amendments to this Constitution MUST be proposed as a documented PR against this repository. Adoption of an amendment requires:
- A written rationale and migration plan included in the PR description.
- Approval by the repository maintainers (minimum: 2 reviewers, one of whom is a designated project owner).
- A version bump following the rules above and an updated `Last Amended` date.

Compliance reviews: All feature PRs MUST include a short compliance checklist referencing the relevant principles (privacy, least privilege, testing, LLM safety). The CI pipeline SHOULD include an automated step to run the test-suite and linting; human reviewers MUST verify privacy and security implications when code accesses browsing content or calls remote LLMs.

**Version**: 0.1.0 | **Ratified**: TODO(RATIFICATION_DATE): project ratification date required | **Last Amended**: 2025-11-20
