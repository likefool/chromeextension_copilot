export type RedactionSpan = {
  start: number
  end: number
  type: string
  masked: string
}

export type RedactionResult = {
  original: string
  redacted: string
  spans: RedactionSpan[]
}

function maskWithAsterisks(len: number) {
  return '*'.repeat(Math.max(1, len))
}

function maskEmail(email: string) {
  const [local, domain] = email.split('@')
  if (!domain) return maskWithAsterisks(email.length)
  const maskedLocal = local.length <= 2 ? maskWithAsterisks(local.length) : local[0] + maskWithAsterisks(local.length - 2) + local.slice(-1)
  return `${maskedLocal}@${domain}`
}

function maskLastNDigits(s: string, n = 4) {
  const digits = s.replace(/\D/g, '')
  if (digits.length <= n) return maskWithAsterisks(s.length)
  const last = digits.slice(-n)
  return maskWithAsterisks(digits.length - n) + last
}

const PATTERNS: { type: string; re: RegExp }[] = [
  { type: 'email', re: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
  { type: 'phone', re: /\+?\d[\d \-().]{6,}\d/g },
  { type: 'credit_card', re: /\b(?:\d[ -]*?){13,16}\b/g },
  { type: 'ssn', re: /\b\d{3}-\d{2}-\d{4}\b/g }
]

export function redact(input: string): RedactionResult {
  const spans: RedactionSpan[] = []

  // Collect matches
  for (const p of PATTERNS) {
    for (const m of input.matchAll(p.re)) {
      const start = m.index ?? 0
      const end = start + m[0].length
      let masked = ''
      if (p.type === 'email') masked = maskEmail(m[0])
      else if (p.type === 'credit_card') masked = maskLastNDigits(m[0], 4)
      else if (p.type === 'ssn') masked = maskLastNDigits(m[0], 4)
      else if (p.type === 'phone') masked = maskLastNDigits(m[0], 4)
      else masked = maskWithAsterisks(m[0].length)
      spans.push({ start, end, type: p.type, masked })
    }
  }

  // Sort spans and apply masking without corrupting indexes
  spans.sort((a, b) => a.start - b.start)

  // Build redacted string using slices
  let out = ''
  let last = 0
  for (const s of spans) {
    if (s.start < last) continue
    out += input.slice(last, s.start)
    out += s.masked
    last = s.end
  }
  out += input.slice(last)

  return { original: input, redacted: out, spans }
}

export default { redact }
