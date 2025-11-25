import { redact } from '../index'
import { getRedactionPreview } from '../preview'

test('getRedactionPreview returns preview and highlights', () => {
  const input = 'Contact alice@example.com or call 555-123-4567.'
  const r = redact(input)
  const p = getRedactionPreview(r)
  expect(p.preview).toBeDefined()
  expect(Array.isArray(p.highlights)).toBeTruthy()
  expect(p.highlights.length).toBeGreaterThan(0)
})
