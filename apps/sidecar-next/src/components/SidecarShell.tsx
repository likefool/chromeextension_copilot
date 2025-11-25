import React from 'react'
import SelectionPreview from './SelectionPreview'
import OperationSelector from './OperationSelector'
import StreamingOutput from './StreamingOutput'
import { connectSSE } from '../utils/sseClient'

export default function SidecarShell() {
  const [selectedText, setSelectedText] = React.useState('Select text on the page...')
  const [operation, setOperation] = React.useState<'summary' | 'detect' | 'explain' | 'translate'>('summary')
  const [streamingOutput, setStreamingOutput] = React.useState<string>('')
  const [running, setRunning] = React.useState(false)
  const cancelRef = React.useRef<() => void | null>(null)

  const startStreaming = () => {
    setStreamingOutput('')
    setRunning(true)
    // try local mock SSE endpoint
    try {
      cancelRef.current = connectSSE('http://localhost:8081/sse', (msg) => {
        if (msg.text) setStreamingOutput(prev => prev + '\n' + msg.text)
        if (msg.done) {
          setRunning(false)
          if (cancelRef.current) cancelRef.current()
        }
      })
    } catch (err) {
      // fallback to simulated streaming
      const parts = ['Processing selection...', 'Analyzing...', 'Generating result...', 'Done']
      let i = 0
      const iv = setInterval(() => {
        setStreamingOutput(prev => prev + '\n' + parts[i])
        i++
        if (i >= parts.length) {
          clearInterval(iv)
          setRunning(false)
        }
      }, 500)
      cancelRef.current = () => clearInterval(iv)
    }
  }

  const stopStreaming = () => {
    if (cancelRef.current) cancelRef.current()
    setRunning(false)
  }

  return (
    <div style={{ width: 420, padding: 12, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <h2>Sidecar</h2>
      <SelectionPreview text={selectedText} onConsent={() => { /* consent acknowledged */ }} onChange={setSelectedText} />
      <OperationSelector value={operation} onChange={(op) => setOperation(op)} />
      <div style={{ marginTop: 8 }}>
        <button onClick={startStreaming} disabled={running}>Run</button>
        <button onClick={stopStreaming} disabled={!running} style={{ marginLeft: 8 }}>Stop</button>
      </div>
      <StreamingOutput output={streamingOutput} running={running} />
    </div>
  )
}
