import React from 'react'

export default function OperationSelector({ value, onChange }: { value: string; onChange: (v: any) => void }) {
  return (
    <div style={{ marginTop: 12 }}>
      <label><strong>Operation:</strong></label>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{ marginLeft: 8 }}>
        <option value="summary">Summary</option>
        <option value="detect">Detect</option>
        <option value="explain">Explain</option>
        <option value="translate">Translate</option>
      </select>
    </div>
  )
}
