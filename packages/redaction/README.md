# Redaction POC

Simple TypeScript POC to detect and mask common PII: email, phone, credit card-like numbers, SSN.

Run tests:

```bash
cd packages/redaction
npm ci
npm test
```

React hook usage (factory):

```ts
import React from 'react'
import { createUseRedactionPreview } from '@alike/redaction'

const useRedaction = createUseRedactionPreview({ useState: React.useState, useEffect: React.useEffect })

function Preview({ text }: { text: string }) {
	const { preview, highlights } = useRedaction(text)
	return <div>{preview}</div>
}
```

