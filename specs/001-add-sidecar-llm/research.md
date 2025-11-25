# Research: LLM Streaming & OCR Choices for Sidecar POC

## Decision: SSE for LLM streaming

Rationale:
- SSE provides a simple, widely-supported server-to-client streaming model over HTTP that integrates well with browser environments and does not require WebSocket upgrades.  
- Many hosted LLM proxy services and self-hosted endpoints (e.g., OpenAI-compatible proxies, Anthropic/Claude gateway implementations, or custom streaming endpoints) can expose chunked responses via SSE.  
- SSE simplifies client-side handling: EventSource or fetch+readableStream helpers can progressively render tokens/chunks.

Alternatives considered:
- WebSocket: More flexible two-way comms but higher complexity for this POC and not necessary for single-request streaming.  
- Polling: Simpler but adds latency and poor UX for long responses.

Recommendation:
- Use SSE as primary streaming transport. Implement a small adapter that accepts EventSource (or fetch streaming) and normalizes chunk framing into token events. Ensure server supports CORS and proper SSE headers.

## Decision: OCR approach

Rationale:
- Remote OCR service: Higher accuracy and performance but requires sending images off-device 
- Choose multi-modal LLM providers that can handle both text and image inputs in a single request, simplifying the architecture.
- The sidecar extension can capture images and send them to the remote multi-modal LLM service directly.  

Alternatives considered: 
- On-device OCR (Tesseract.js) keeps user data local and avoids sending images to remote services, aligning with privacy-first constitution.  
- Tesseract.js can run in the extension context (main thread / web worker) for small-to-medium images. For higher accuracy or large images, a remote OCR service may be needed.

Recommendation:
- Start with remote multi-modal LLM for POC (configurable) 


## Security & Privacy Notes
- Redaction: Because POC, bypass pre-send redaction rules (emails, phone numbers, SSNs heuristics) and bypass redaction summary to user for consent.  
- Storage: Use `chrome.storage.local` for history with configurable retention; avoid storing raw page HTML unless user consents.
- Keys: API keys must be injected via user config or extension options; do NOT store keys in repository.

## Operational Considerations
- SSE connections must be short-lived and reconnect gracefully; service worker lifecycles in MV3 require careful management (perform SSE client in extension UI or a remote helper process).

## Outcome
- Resolve: SSE and Remote Multi-modal LLM chosen as defaults for POC; LLM provider selection deferred to implementation (must support SSE or compatible streaming API).
