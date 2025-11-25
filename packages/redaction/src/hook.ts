import type { RedactionResult } from './index'
import { getRedactionPreview } from './preview'

export type UseRedactionPreview = (input: string) => { preview: string; highlights: { start: number; end: number; type: string }[] }

// Factory that accepts the React hooks to avoid adding React as a dependency here
export function createUseRedactionPreview(ReactHooks: { useState: any; useEffect: any; }) {
  const { useState, useEffect } = ReactHooks
  return function useRedactionPreview(input: string) {
    const [state, setState] = useState(() => ({ preview: input, highlights: [] }))
    useEffect(() => {
      // Lazy import to avoid circular deps in test harness
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { redact } = require('./index') as { redact: (s: string) => RedactionResult }
      const result = redact(input)
      const preview = getRedactionPreview(result)
      setState(preview)
    }, [input])
    return state
  }
}

export default { createUseRedactionPreview }
