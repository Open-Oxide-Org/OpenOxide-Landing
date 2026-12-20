import { useEffect, useRef, useState } from 'react'

function formatDisplayCommand(command) {
  if (!command || command.length <= 48) return command

  return command.replace(/https?:\/\/\S+/g, (url) => {
    if (url.length <= 36) return url
    try {
      const { hostname, pathname } = new URL(url)
      const parts = pathname.split('/').filter(Boolean)
      if (hostname === 'raw.githubusercontent.com' && parts.length >= 4) {
        return `…/${parts[1]}/${parts[parts.length - 1]}`
      }
      if (parts.length >= 2) {
        return `…/${parts.slice(-2).join('/')}`
      }
      if (parts.length === 1) {
        return `…/${parts[0]}`
      }
      return hostname
    } catch {
      return url
    }
  })
}

function renderHighlighted(text) {
  const parts = text.split(/(\s+)/)
  let expectCmd = true

  return parts.map((part, idx) => {
    if (/^\s+$/.test(part)) return part

    if (part === '|' || part === '&&' || part === ';') {
      expectCmd = true
      return <span key={idx} className="cmd__tok--op">{part}</span>
    }

    if (expectCmd) {
      expectCmd = false
      return <span key={idx} className="cmd__tok--fn">{part}</span>
    }

    if (part.startsWith('-')) {
      return <span key={idx} className="cmd__tok--flag">{part}</span>
    }

    if (part.startsWith('http') || part.startsWith('…/') || part.includes('/')) {
      return <span key={idx} className="cmd__tok--str">{part}</span>
    }

    return <span key={idx}>{part}</span>
  })
}

export default function CopyCommand({ command, displayText }) {
  const [copied, setCopied] = useState(false)
  const [highlighted, setHighlighted] = useState(false)
  const timerRef = useRef(null)
  const shown = displayText ?? formatDisplayCommand(command)

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  const copy = async () => {
    try { await navigator.clipboard.writeText(command) } catch { /* ignore */ }
    setCopied(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className={`cmd ${highlighted ? 'is-highlighted' : ''}`}>
      <span className="cmd__prompt" aria-hidden="true">$</span>
      <code title={command}>{highlighted ? renderHighlighted(shown) : shown}</code>
      <button
        type="button"
        role="switch"
        aria-checked={highlighted}
        className={`cmd__toggle ${highlighted ? 'is-on' : ''}`}
        onClick={() => setHighlighted((prev) => !prev)}
        aria-label="Toggle syntax highlighting"
        title={highlighted ? 'Syntax highlighting: On' : 'Syntax highlighting: Off'}
      >
        <span className="cmd__toggle-thumb" aria-hidden="true" />
      </button>
      <button
        type="button"
        className={`cmd__btn ${copied ? 'is-copied' : ''}`}
        onClick={copy}
        aria-label={copied ? 'Copied install command' : 'Copy install command'}
        title={copied ? 'Copied!' : 'Copy install command'}
      >
        {copied ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        )}
      </button>
    </div>
  )
}
