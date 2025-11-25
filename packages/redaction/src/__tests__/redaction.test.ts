import { redact } from '../index'

describe('redact', () => {
  test('redacts email addresses', () => {
    const input = 'Contact me at alice@example.com for info.'
    const r = redact(input)
    expect(r.spans.some(s => s.type === 'email')).toBeTruthy()
    expect(r.redacted).toContain('@example.com')
  })

  test('redacts phone numbers', () => {
    const input = 'Call +1 (555) 123-4567 now.'
    const r = redact(input)
    expect(r.spans.some(s => s.type === 'phone')).toBeTruthy()
    // expect last 4 digits preserved somewhere in the string
    expect(r.redacted).toMatch(/\d{4}/)
  })

  test('redacts credit card-like numbers', () => {
    const input = 'Card 4111 1111 1111 1111 expires soon.'
    const r = redact(input)
    expect(r.spans.some(s => s.type === 'credit_card')).toBeTruthy()
    // last 4 digits should be visible
    expect(r.redacted).toMatch(/\d{4} expires/) 
  })

  test('redacts ssn', () => {
    const input = 'SSN 123-45-6789 should be hidden.'
    const r = redact(input)
    expect(r.spans.some(s => s.type === 'ssn')).toBeTruthy()
    expect(r.redacted).toContain('6789')
  })
})
