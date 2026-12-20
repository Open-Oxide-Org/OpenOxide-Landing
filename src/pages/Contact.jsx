import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import useReveal from '../hooks/useReveal.js'
import { GITHUB_URL } from '../constants.js'

const KEY = import.meta.env.VITE_WEB3FORMS_KEY
const EMPTY = { name: '', email: '', topic: 'Beta support', msg: '' }

export default function Contact() {
  const scope = useReveal()
  const [f, setF] = useState(EMPTY)
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const keyMissing = !KEY || KEY === 'your_web3forms_access_key'

  const submit = async (e) => {
    e.preventDefault()
    if (keyMissing || status === 'sending') return
    setStatus('sending'); setError('')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: KEY,
          subject: `OpenOxide contact: ${f.topic}`,
          from_name: 'OpenOxide Landing',
          name: f.name, email: f.email, topic: f.topic, message: f.msg,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.success) { setStatus('success'); setF(EMPTY) }
      else { setStatus('error'); setError(data.message || 'Something went wrong. Please try again.') }
    } catch {
      setStatus('error'); setError('Network error. Check your connection and try again.')
    }
  }

  return (
    <div ref={scope}>
      <PageHeader centered title={['Talk to the', 'people building it.']}>
        Have a question about deploying or running OpenOxide? Send us a note and we'll get back to you.
      </PageHeader>

      <section className="container section contact-grid">
        <div data-reveal className="contact-form">
          <div className="form-head">
            <h3>Send us a message</h3>
            <p className="muted small">Tell us what you are deploying. We read every note.</p>
          </div>
          <form onSubmit={submit} noValidate={false}>
            <label>Name<input required value={f.name} onChange={set('name')} placeholder="Ferris Crab" autoComplete="name" /></label>
            <label>Email<input required type="email" value={f.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" /></label>
            <label>Topic
              <span className="select-wrap">
                <select value={f.topic} onChange={set('topic')}>
                  <option>Beta support</option><option>Team / Priority support</option><option>Enterprise / custom modules</option><option>Something else</option>
                </select>
              </span>
            </label>
            <label>Message<textarea required rows="5" value={f.msg} onChange={set('msg')} placeholder="What are you deploying, and where are you stuck?" /></label>
            <input type="checkbox" name="botcheck" tabIndex="-1" autoComplete="off" className="hp" aria-hidden="true" />
            <button className="btn btn--primary form-submit" type="submit" disabled={status === 'sending' || keyMissing}>
              {status === 'sending' ? <><span className="spin" />Sending…</> : 'Send message →'}
            </button>
            <div className="banners" aria-live="polite">
              {keyMissing && (
                <div className="banner banner--warn" role="status">
                  <b>Contact form not configured.</b> Add <code>VITE_WEB3FORMS_KEY</code> to your <code>.env</code> file (see <code>.env.example</code>).
                </div>
              )}
              {status === 'success' && (
                <div className="banner banner--ok" role="status"><b>Message sent.</b> Thanks for reaching out — we'll get back to you soon.</div>
              )}
              {status === 'error' && (
                <div className="banner banner--err" role="alert"><b>Couldn't send.</b> {error}</div>
              )}
            </div>
          </form>
        </div>

        <aside className="contact-aside" data-stagger>
          <div className="contact-block">
            <h3>What helps us debug faster</h3>
            <ul className="tips">
              <li><b>Linux distro</b> and version of the server</li>
              <li><b>Docker Engine</b> version (Snap Docker is not supported)</li>
              <li><b>Panel and agent logs</b> around the failure</li>
              <li><b>Stack type</b>: language, builder and Compose or Swarm</li>
            </ul>
          </div>

          <div className="contact-block">
            <div className="repo-row">
              <div>
                <h3>GitHub Repository</h3>
                <p className="muted small">Inspect the Rust engine, open issues, or follow recent commits.</p>
              </div>
              <a className="link" href={GITHUB_URL} target="_blank" rel="noreferrer">View on GitHub ↗</a>
            </div>
          </div>
        </aside>
      </section>
    </div>
  )
}
