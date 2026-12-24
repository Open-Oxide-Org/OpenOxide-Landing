import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { Analytics } from '@vercel/analytics/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import SideScrollbar from './components/SideScrollbar.jsx'
import LiveBackground from './components/LiveBackground.jsx'
import Overview from './pages/Overview.jsx'
import About from './pages/About.jsx'
// Pricing hidden for now — re-enable by restoring the import and route below.
// import Pricing from './pages/Pricing.jsx'
import Contact from './pages/Contact.jsx'
import Compare, { CompareIndex } from './pages/Compare.jsx'
import ContentPage from './pages/ContentPage.jsx'
import NotFound from './pages/NotFound.jsx'
import { CONTENT_PAGES } from './content.js'
import useSeo from './hooks/useSeo.js'
import useSmoothScroll, { scrollToTop } from './hooks/useSmoothScroll.js'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const { pathname } = useLocation()
  useSmoothScroll()
  useSeo()
  useEffect(() => {
    scrollToTop()
    const t = setTimeout(() => ScrollTrigger.refresh(), 100)
    return () => clearTimeout(t)
  }, [pathname])

  return (
    <>
      <LiveBackground />
      <Navbar />
      <main key={pathname}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/about" element={<About />} />
          {/* <Route path="/pricing" element={<Pricing />} /> */}
          <Route path="/pricing" element={<Navigate to="/" replace />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/compare" element={<CompareIndex />} />
          <Route path="/compare/:slug" element={<Compare />} />
          {CONTENT_PAGES.map((p) => <Route key={p.path} path={p.path} element={<ContentPage page={p} />} />)}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <SideScrollbar />
      <Analytics />
    </>
  )
}
