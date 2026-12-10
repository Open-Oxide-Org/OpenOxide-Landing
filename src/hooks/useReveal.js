import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Reveals every [data-reveal] child on scroll; [data-stagger] groups stagger their children.
export default function useReveal() {
  const scope = useRef(null)
  useGSAP(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 36, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })
    gsap.utils.toArray('[data-stagger]').forEach((group) => {
      gsap.from(group.children, {
        y: 40, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: group, start: 'top 85%', once: true },
      })
    })
    // Section choreography: each section tilts/scales in with a soft clip reveal,
    // while its heading drifts with a little parallax depth.
    gsap.utils.toArray('.section').forEach((sec) => {
      gsap.fromTo(sec,
        { opacity: 0.15, y: 70, scale: 0.955, rotateX: 7, transformPerspective: 1100, transformOrigin: '50% 0%', clipPath: 'inset(5% 2% 0% 2% round 28px)' },
        {
          opacity: 1, y: 0, scale: 1, rotateX: 0, clipPath: 'inset(0% 0% 0% 0% round 0px)',
          duration: 1.25, ease: 'expo.out', clearProps: 'transform,clipPath,opacity',
          scrollTrigger: { trigger: sec, start: 'top 88%', once: true },
        })
      const head = sec.querySelector('.section__head')
      if (head) {
        gsap.fromTo(head, { yPercent: 10 }, {
          yPercent: -10, ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      }
    })
  }, { scope })
  return scope
}
