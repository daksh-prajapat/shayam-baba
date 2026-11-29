'use client'
import { useRef } from 'react'
import Link from 'next/link'
import { FaWhatsapp } from 'react-icons/fa'
import { FiDownload, FiPrinter, FiX, FiCheck, FiShare2, FiClock } from 'react-icons/fi'
import { formatDate, setVerifiedPhone, paymentStatusLabel } from '@/lib/bookingStorage'
import './ReceiptModal.css'

export default function ReceiptModal({ booking, onClose }) {
  const receiptRef = useRef(null)

  if (!booking) return null

  // Normalize: server returns bookingId, localStorage returns id
  const bookingDisplayId = booking.bookingId || booking.id || '—'

  const pymtLabel = paymentStatusLabel(booking.paymentStatus)
  const isPaid    = booking.paymentStatus === 'paid' && booking.paymentVerified

  const handlePrint = () => {
    const content = receiptRef.current.innerHTML
    const printWindow = window.open('', '_blank', 'width=620,height=850')
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="hi">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Receipt - ${bookingDisplayId}</title>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link href="https://fonts.googleapis.com/css2?family=Tiro+Devanagari+Hindi&family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Poppins', sans-serif; background: #fff; color: #1a0a24; padding: 24px; }
            .hindi-text { font-family: 'Tiro Devanagari Hindi', serif; }
            .receipt-print { max-width: 500px; margin: 0 auto; border: 2px solid #D4A017; border-radius: 12px; overflow: hidden; }
            .rp-header { background: linear-gradient(135deg, #1a0a24, #2d1040); color: #D4A017; text-align: center; padding: 24px 20px; }
            .rp-header .rp-logo { font-size: 2.5rem; margin-bottom: 8px; }
            .rp-header h2 { font-size: 1.5rem; margin-bottom: 4px; font-family: 'Tiro Devanagari Hindi', serif; }
            .rp-header p { font-size: 0.82rem; opacity: 0.85; margin-top: 3px; color: rgba(255,255,255,0.8); }
            .rp-id { background: #D4A017; color: #1a0a24; text-align: center; padding: 10px 16px; font-weight: 700; font-size: 0.95rem; display:flex; align-items:center; justify-content:center; gap:12px; flex-wrap:wrap; }
            .rp-status { display:inline-block; padding:3px 14px; border-radius:20px; font-size:0.78rem; font-weight:700; color:#fff; }
            .rp-price-box { background: #fff8e7; border-bottom: 2px solid #D4A017; padding: 20px; text-align: center; }
            .rp-price-box .amount { font-size: 2.4rem; font-weight: 800; color: #D4A017; }
            .rp-price-box .svc { font-size: 0.82rem; color: #888; margin-top: 4px; font-family: 'Tiro Devanagari Hindi', serif; }
            .rp-body { padding: 16px 20px; }
            .rp-row { display:flex; justify-content:space-between; align-items:flex-start; padding:9px 0; border-bottom:1px solid #f0e8d0; font-size:0.88rem; gap:12px; }
            .rp-row:last-child { border-bottom:none; }
            .rp-label { color:#888; flex-shrink:0; font-family:'Tiro Devanagari Hindi',serif; }
            .rp-value { font-weight:600; color:#1a0a24; text-align:right; word-break:break-word; }
            .rp-footer { background:#1a0a24; color:#D4A017; text-align:center; padding:18px; }
            .rp-footer p { font-size:0.82rem; line-height:1.7; }
            @media print {
              body { padding: 0; }
              @page { margin: 10mm; size: A5; }
            }
          </style>
        </head>
        <body>${content}</body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => { printWindow.print() }, 600)
  }

  const handleWhatsApp = () => {
    const msg = `🙏 *जय श्री श्याम*%0A%0A` +
      `📄 *बुकिंग रसीद / Receipt*%0A` +
      `━━━━━━━━━━━━━━━━━━━━%0A` +
      `🔖 Booking ID: *${bookingDisplayId}*%0A` +
      `📌 सेवा: *${booking.serviceName}*%0A` +
      `💰 राशि: *₹${booking.amount}*%0A` +
      `👤 नाम: *${booking.name}*%0A` +
      `📞 फोन: *${booking.phone}*%0A` +
      (booking.date ? `📅 दिनांक: *${booking.date}*%0A` : '') +
      `📊 Payment: *${pymtLabel.text}*%0A` +
      (booking.razorpayPaymentId ? `🆔 Payment ID: *${booking.razorpayPaymentId}*%0A` : '') +
      `🕐 बुकिंग समय: *${formatDate(booking.createdAt)}*%0A` +
      `━━━━━━━━━━━━━━━━━━━━%0A` +
      `🙏 बाबा श्याम की कृपा आप पर बनी रहे!%0A` +
      `📞 सम्पर्क: 9051858687`
    window.open(`https://wa.me/?text=${msg}`, '_blank')
  }

  const handleShare = async () => {
    const text = `🙏 जय श्री श्याम\n\nBooking ID: ${bookingDisplayId}\nसेवा: ${booking.serviceName}\nराशि: ₹${booking.amount}\nनाम: ${booking.name}\nPayment: ${pymtLabel.text}\n\nखाटू श्याम जी - 9051858687`
    if (navigator.share) {
      await navigator.share({ title: 'बुकिंग रसीद', text })
    } else {
      navigator.clipboard.writeText(text)
      alert('Receipt copied to clipboard!')
    }
  }

  return (
    <div className="receipt-overlay" onClick={onClose}>
      <div className="receipt-modal" onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="rm-header">
          <h3 className="hindi-text">
            {isPaid ? '🎉 Payment Successful!' : '📋 बुकिंग Receipt'}
          </h3>
          <button className="rm-close" onClick={onClose}><FiX /></button>
        </div>

        {/* Action Buttons */}
        <div className="rm-actions">
          <button className="rm-btn rm-print" onClick={handlePrint}>
            <FiPrinter /> <span className="hindi-text">Print / Download</span>
          </button>
          <button className="rm-btn rm-wa" onClick={handleWhatsApp}>
            <FaWhatsapp /> <span className="hindi-text">WhatsApp</span>
          </button>
          <button className="rm-btn rm-share" onClick={handleShare}>
            <FiShare2 /> <span className="hindi-text">Share</span>
          </button>
        </div>

        {/* Receipt Content */}
        <div className="rm-receipt-wrap">
          <div ref={receiptRef}>
            <div className="receipt-print">
              {/* Receipt Header */}
              <div className="rp-header">
                <div className="rp-logo">🙏</div>
                <h2 className="hindi-text">खाटू श्याम जी</h2>
                <p>Khatu Shyam Ji — Official Booking Receipt</p>
                <p>📞 9051858687</p>
              </div>

              {/* Booking ID + status */}
              <div className="rp-id">
                🔖 Booking ID: {bookingDisplayId}
                <span
                  className="rp-status"
                  style={{ background: pymtLabel.color }}
                >
                  {pymtLabel.text}
                </span>
              </div>

              {/* Price */}
              <div className="rp-price-box">
                <div className="hindi-text svc-label">कुल राशि</div>
                <div className="amount">₹{booking.amount?.toLocaleString('hi-IN')}</div>
                <div className="hindi-text svc">{booking.serviceName}</div>
              </div>

              {/* Details */}
              <div className="rp-body">
                <div className="rp-row">
                  <span className="rp-label hindi-text">👤 नाम</span>
                  <span className="rp-value hindi-text">{booking.name}</span>
                </div>
                <div className="rp-row">
                  <span className="rp-label hindi-text">📞 फोन</span>
                  <span className="rp-value">{booking.phone}</span>
                </div>
                {booking.date && (
                  <div className="rp-row">
                    <span className="rp-label hindi-text">📅 दिनांक</span>
                    <span className="rp-value hindi-text">{booking.date}</span>
                  </div>
                )}
                {booking.occasion && (
                  <div className="rp-row">
                    <span className="rp-label hindi-text">🎊 अवसर</span>
                    <span className="rp-value hindi-text">{booking.occasion}</span>
                  </div>
                )}
                {booking.address && (
                  <div className="rp-row">
                    <span className="rp-label hindi-text">🏠 पता</span>
                    <span className="rp-value hindi-text">{booking.address}</span>
                  </div>
                )}
                {booking.persons && (
                  <div className="rp-row">
                    <span className="rp-label hindi-text">👥 व्यक्ति</span>
                    <span className="rp-value hindi-text">{booking.persons}</span>
                  </div>
                )}
                <div className="rp-row">
                  <span className="rp-label hindi-text">📌 सेवा</span>
                  <span className="rp-value hindi-text">{booking.serviceName}</span>
                </div>
                {/* Payment details — show only if paid */}
                <div className="rp-row">
                  <span className="rp-label hindi-text">💳 Payment Status</span>
                  <span className="rp-value" style={{ color: pymtLabel.color, fontWeight: 700 }}>
                    {pymtLabel.text}
                  </span>
                </div>
                {booking.razorpayPaymentId && (
                  <div className="rp-row">
                    <span className="rp-label hindi-text">🆔 Payment ID</span>
                    <span className="rp-value" style={{ fontSize: '0.75rem', wordBreak: 'break-all' }}>
                      {booking.razorpayPaymentId}
                    </span>
                  </div>
                )}
                <div className="rp-row">
                  <span className="rp-label hindi-text">🕐 बुकिंग समय</span>
                  <span className="rp-value hindi-text">{formatDate(booking.createdAt)}</span>
                </div>
                <div className="rp-row">
                  <span className="rp-label hindi-text">📊 स्थिति</span>
                  <span className="rp-value" style={{ color: isPaid ? '#25d366' : '#888', fontWeight: 700 }}>
                    ✓ {booking.status}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="rp-footer">
                <p className="hindi-text">🙏 बाबा श्याम की कृपा आप पर बनी रहे!</p>
                <p className="rp-footer-sub">खाटू श्याम जी, सीकर, राजस्थान • 9051858687</p>
                <p className="rp-footer-tiny">This is a digital receipt. Keep it safe.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Close + History */}
        <div className="rm-bottom-actions">
          <Link
            href="/booking-history"
            className="rm-history-btn hindi-text"
            onClick={() => {
              if (booking?.phone) {
                const clean = booking.phone.replace(/\D/g, '').slice(-10)
                if (clean.length === 10) setVerifiedPhone(clean)
              }
            }}
          >
            <FiClock /> 📋 अपनी सभी बुकिंग देखें
          </Link>
          <button className="rm-close-btn hindi-text" onClick={onClose}>बंद करें</button>
        </div>
      </div>
    </div>
  )
}
