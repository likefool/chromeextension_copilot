import React from 'react'

export default function StreamingOutput({ output, running }: { output: string; running?: boolean }) {
  const [displayed, setDisplayed] = React.useState('')
  const [cursorOn, setCursorOn] = React.useState(true)
  const timers = React.useRef<number[]>([])
  const prevOutputRef = React.useRef('')

  React.useEffect(() => {
    const prev = prevOutputRef.current
    if (output === prev) return
    // compute new chunk
    const newChunk = output.slice(prev.length)
    prevOutputRef.current = output

    // clear any pending timers
    timers.current.forEach(t => clearTimeout(t))
    timers.current = []

    if (!newChunk) return

    // append one char at a time
    let idx = 0
    for (let i = 0; i < newChunk.length; i++) {
      const t = window.setTimeout(() => {
        setDisplayed(d => d + newChunk[i])
      }, i * 20)
      timers.current.push(t)
      idx = i
    }
  }, [output])

  React.useEffect(() => {
    let iv: number | undefined
    if (running) {
      iv = window.setInterval(() => setCursorOn(v => !v), 500)
    } else {
      setCursorOn(false)
    }
    return () => { if (iv) clearInterval(iv) }
  }, [running])

  React.useEffect(() => {
    // reset when output cleared
    if (!output) {
      prevOutputRef.current = ''
      setDisplayed('')
    }
  }, [output])

  return (
    <div style={{ marginTop: 12, border: '1px dashed #ddd', padding: 8, borderRadius: 6, minHeight: 80 }}>
      <strong>Streaming Output</strong>
      <div style={{ whiteSpace: 'pre-wrap', marginTop: 8, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, monospace' }}>
        {displayed ? (
          parseHighlighted(displayed).map((p, i) => (
            <span key={i} style={styleForType(p.type)}>{p.text}</span>
          ))
        ) : (
          <em>No output yet</em>
        )}
        <span style={{ visibility: cursorOn ? 'visible' : 'hidden' }}>{running ? '▍' : ''}</span>
      </div>
    </div>
  )
}

type Part = { text: string; type: 'plain' | 'code' | 'bold' | 'link' }

function parseHighlighted(s: string): Part[] {
  const parts: Part[] = []
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|(https?:\/\/\S+)/g
  let lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(s)) !== null) {
    if (m.index > lastIndex) {
      parts.push({ text: s.slice(lastIndex, m.index), type: 'plain' })
    }
    if (m[1]) parts.push({ text: m[1], type: 'code' })
    else if (m[2]) parts.push({ text: m[2], type: 'bold' })
    else if (m[3]) parts.push({ text: m[3], type: 'link' })
    lastIndex = re.lastIndex
  }
  if (lastIndex < s.length) parts.push({ text: s.slice(lastIndex), type: 'plain' })
  return parts
}

function styleForType(t: Part['type']): React.CSSProperties {
  switch (t) {
    case 'code':
      return { background: '#f6f8fa', padding: '2px 4px', borderRadius: 4, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, monospace' }
    case 'bold':
      return { fontWeight: 700 }
    case 'link':
      return { color: '#0366d6', textDecoration: 'underline' }
    default:
      return {}
  }
}
