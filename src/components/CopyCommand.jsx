import { useState } from 'react'

export default function CopyCommand({ command }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(command) } catch { /* ignore */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  return (
    <div className="cmd">
      <span className="cmd__prompt">$</span>
      <code>{command}</code>
      <button className="cmd__btn" onClick={copy} aria-label="Copy command">{copied ? 'Copied ✓' : 'Copy'}</button>
    </div>
  )
}
