import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'

export default function NotFound() {
  return (
    <>
      <PageHeader centered kicker="404" title={['This page', 'does not exist.']}>
        The link may be old or mistyped. <Link className="link" to="/">Go to the overview</Link> or <Link className="link" to="/features">see all features</Link>.
      </PageHeader>
      <div style={{ minHeight: '20vh' }} />
    </>
  )
}
