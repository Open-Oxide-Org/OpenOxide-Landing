export default function Logo({ size = 26 }) {
  return (
    <img
      src="/logo.png"
      alt=""
      width={size}
      height={size}
      className="brand__logo"
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  )
}
