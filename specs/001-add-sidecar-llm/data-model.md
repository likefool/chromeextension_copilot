# Data Model: Sidecar LLM Content Actions

## Entities

- **UserProfile**
  - `id`: string (extension-specific, optional)
  - `displayName`: string
  - `preferredLanguage`: string
  - `llmProvider`: { name, endpoint, streaming: boolean }
  - `consentSettings`: { sendPII: boolean, historyRetentionDays: number }

- **Selection**
  - `id`: string
  - `type`: "text" | "image"
  - `preview`: string
  - `fullContent`: string (optional, may be truncated)
  - `sourceUrl`: string
  - `timestamp`: iso8601

- **Operation**
  - `id`: string (summary|detect|explain|translate)
  - `params`: object (e.g., target language)
  - `promptTemplate`: string

- **LLMRequest**
  - `id`: string
  - `selectionId`: string
  - `operationId`: string
  - `prompt`: string
  - `redactionApplied`: boolean
  - `consentGiven`: boolean
  - `timestamp`: iso8601

- **LLMResponse**
  - `id`: string
  - `requestId`: string
  - `output`: string
  - `streaming`: boolean
  - `modelMeta`: object
  - `timestamp`: iso8601

- **HistoryEntry**
  - `id`: string
  - `request`: LLMRequest
  - `response`: LLMResponse

## Storage Strategies
- Use `chrome.storage.local` for HistoryEntry items; store small text outputs and metadata.  
- For images or large blobs, store references in IndexedDB and keep only thumbnails + metadata in extension storage.
