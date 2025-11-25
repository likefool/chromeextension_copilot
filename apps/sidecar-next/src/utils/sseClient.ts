export type SSEHandler = (msg: { text?: string; done?: boolean }) => void

export function connectSSE(url: string, onMessage: SSEHandler) {
  if (typeof EventSource !== 'undefined') {
    const es = new EventSource(url)
    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data)
        onMessage(data)
      } catch (err) {
        console.warn('Invalid SSE JSON', err)
      }
    }
    es.onerror = () => {
      es.close()
    }
    return () => es.close()
  }

  // Fallback: poll with fetch (simple emulation)
  let stopped = false
  const poll = async () => {
    try {
      const r = await fetch(url)
      const text = await r.text()
      const parts = text.split('\n\n').filter(Boolean)
      for (const p of parts) {
        if (p.startsWith('data:')) {
          const payload = p.replace(/^data:\s*/, '')
          onMessage(JSON.parse(payload))
        }
      }
    } catch (err) {
      // ignore
    }
    if (!stopped) setTimeout(poll, 1000)
  }
  poll()
  return () => { stopped = true }
}
