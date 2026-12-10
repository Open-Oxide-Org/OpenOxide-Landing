import { FAQ } from '../faq.js'

export default function FaqSection() {
  return (
    <section className="container section" id="s-faq" data-snap data-label="FAQ">
      <div className="section__head" data-reveal>
        <div className="kicker"><span className="dot" />FAQ</div>
        <h2 className="display display--md">Frequently asked questions.</h2>
        <p className="lead">Straight answers about OpenOxide, the self-hosted deployment platform.</p>
      </div>
      <div className="faq" data-stagger>
        {FAQ.map((item, i) => (
          <details className="faq__item" key={item.q} open={i === 0}>
            <summary><span>{item.q}</span><i aria-hidden="true" /></summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
