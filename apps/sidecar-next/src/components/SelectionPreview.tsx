import React from 'react'

export default function SelectionPreview({ text, onConsent, onChange }: { text: string; onConsent: () => void; onChange: (v: string) => void }) {
  const [consented, setConsented] = React.useState(false)
  return (
    <div style={{ border: '1px solid #eee', padding: 8, borderRadius: 6 }}>
      <strong>Selection Preview</strong>
      <textarea value={text} onChange={(e) => onChange(e.target.value)} rows={3} style={{ width: '100%', marginTop: 8 }} />
      <div style={{ marginTop: 8 }}>
        <label>
          <input type="checkbox" checked={consented} onChange={(e) => setConsented(e.target.checked)} /> I consent to send this selection to the LLM
        </label>
        <button onClick={() => { if (consented) { onConsent(); } }} style={{ marginLeft: 8 }}>Confirm</button>
      </div>
    </div>
  )
}
