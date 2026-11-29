'use client'
import { useState, useEffect } from 'react'
import Navbar from './Navbar/Navbar'
import Footer from './Footer/Footer'
import MobileNav from './MobileNav/MobileNav'
import NotificationBanner from './NotificationBanner/NotificationBanner'
import ContactPopup from './ContactPopup/ContactPopup'

const BANNER_H = 42
const NAVBAR_H = 76

export default function ClientLayout({ children }) {
  const [showBanner, setShowBanner] = useState(true)
  const [showPopup, setShowPopup]   = useState(false)
  const [mounted, setMounted]       = useState(false)

  useEffect(() => {
    setMounted(true)
    const t = setTimeout(() => setShowPopup(true), 3000)
    return () => clearTimeout(t)
  }, [])

  // Total fixed header height = banner (if shown) + navbar
  const headerH = (showBanner ? BANNER_H : 0) + NAVBAR_H

  // Expose as CSS variable so hero/any section can use it
  const cssVars = mounted
    ? { '--header-h': `${headerH}px` }
    : { '--header-h': `${NAVBAR_H}px` }

  return (
    <div className="app-wrapper" style={cssVars}>
      {showBanner && (
        <NotificationBanner onClose={() => setShowBanner(false)} />
      )}
      <Navbar onContactClick={() => setShowPopup(true)} bannerVisible={showBanner} />
      {/* NO paddingTop here — each page/section handles its own offset via var(--header-h) */}
      <main className="main-content">
        {children}
      </main>
      <Footer />
      <MobileNav />
      {showPopup && <ContactPopup onClose={() => setShowPopup(false)} />}
    </div>
  )
}
