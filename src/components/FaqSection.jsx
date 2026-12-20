import { useState } from 'react'
import { FAQ } from '../faq.js'

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0)

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx))
  }

  return (
    <section className="container section" id="s-faq" data-snap data-label="FAQ">
      <div className="section__head" data-reveal>
        <div className="kicker"><span className="dot" />FAQ</div>
        <h2 className="display display--md">Frequently asked questions.</h2>
        <p className="lead">Straight answers about OpenOxide, the self-hosted deployment platform.</p>
      </div>
      <div className="faq" data-stagger>
        {FAQ.map((item, i) => {
          const isOpen = openIndex === i
          const panelId = `faq-panel-${i}`
          return (
            <div className={`faq__item ${isOpen ? 'is-open' : ''}`} key={item.q}>
              <button
                type="button"
                className="faq__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(i)}
              >
                <span>{item.q}</span>
                <i className="faq__icon" aria-hidden="true" />
              </button>
              <div className="faq__panel" id={panelId} aria-hidden={!isOpen}>
                <div className="faq__inner">
                  <p>{item.a}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
