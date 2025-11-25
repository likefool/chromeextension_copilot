import { RedactionResult } from './index'

export type Highlight = { start: number; end: number; type: string }

// Returns highlights and a safe preview string with masking already applied
export function getRedactionPreview(result: RedactionResult) {
  const { redacted, spans } = result
  const highlights: Highlight[] = spans.map(s => ({ start: s.start, end: s.end, type: s.type }))
  return { preview: redacted, highlights }
}

export default { getRedactionPreview }
