// Card with a cursor-following spotlight border/glow (pure CSS vars, no re-render).
export default function SpotlightCard({ children, className = '', ...rest }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <div className={`card ${className}`} onMouseMove={onMove} {...rest}>
      {children}
    </div>
  )
}
