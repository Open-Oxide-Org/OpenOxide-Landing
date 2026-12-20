import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

export default function PageHeader({ kicker, title, centered = false, children }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
    if (kicker) {
      tl.from('.ph-kicker', { y: 16, opacity: 0, duration: 0.6 })
    }
    tl.from('.ph-line', { yPercent: 110, duration: 1, stagger: 0.1 }, kicker ? '-=0.3' : 0)
      .from('.ph-sub', { y: 20, opacity: 0, duration: 0.8 }, '-=0.6')
  }, { scope: ref })
  return (
    <section className={`page-header container${centered ? ' page-header--center' : ''}`} ref={ref}>
      {kicker && <div className="kicker ph-kicker"><span className="dot" />{kicker}</div>}
      <h1 className="display">
        {title.map((line, i) => (
          <span className="mask" key={i}><span className="ph-line">{line}</span></span>
        ))}
      </h1>
      <p className="lead ph-sub">{children}</p>
    </section>
  )
}
