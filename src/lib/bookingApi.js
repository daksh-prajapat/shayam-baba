// ── Booking API client — replaces localStorage saveBooking calls ─────────────
// All components call saveBookingToServer() instead of saveBooking()
// Falls back to localStorage ONLY if API fails (offline resilience)

import { saveBooking as saveToLocal } from '@/lib/bookingStorage'
import { trackBookingConversion } from '@/lib/googleAds'

/**
 * saveBookingToServer(bookingData)
 *
 * POSTs to /api/bookings/create.
 * Returns the saved booking object from the server.
 * Falls back to localStorage on network error.
 */
export async function saveBookingToServer(bookingData) {
  try {
    const res = await fetch('/api/bookings/create', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(bookingData),
    })

    const data = await res.json()

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Server save failed')
    }

    // Normalize: server returns _id, bookingId — map to same shape as localStorage
    const booking = {
      ...data.booking,
      id:        data.booking.bookingId,      // keep 'id' field for ReceiptModal compatibility
      createdAt: data.booking.createdAt || new Date().toISOString(),
    }

    // Also save to localStorage as cache (so /booking-history works offline)
    saveToLocal({
      ...booking,
      id: booking.bookingId,
    })

    if (booking.paymentVerified) trackBookingConversion(booking)

    // ── Auto WhatsApp receipt to customer (if paid) ──
    if (booking.paymentVerified && booking.phone) {
      try {
        const phone = booking.phone.replace(/\D/g, '')
        const msg = encodeURIComponent(
          `🙏 *जय श्री श्याम*\n\n` +
          `✅ *बुकिंग Confirmed!*\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🔖 Booking ID: *${booking.bookingId}*\n` +
          `📌 सेवा: *${booking.serviceName}*\n` +
          `💰 राशि: *₹${booking.amount}*\n` +
          `👤 नाम: *${booking.name}*\n` +
          (booking.date ? `📅 दिनांक: *${booking.date}*\n` : '') +
          `━━━━━━━━━━━━━━━━━━\n` +
          `किसी भी सवाल के लिए Call करें: 9051858687\n` +
          `🙏 बाबा श्याम की कृपा आप पर बनी रहे!`
        )
        window.open(`https://wa.me/91${phone}?text=${msg}`, '_blank')
      } catch {
        // Silent fail — don't break the booking flow
      }
    }

    return booking

  } catch (err) {
    console.error('[bookingApi] Server save failed, falling back to localStorage:', err)
    const localBooking = saveToLocal(bookingData)
    if (localBooking?.paymentVerified) trackBookingConversion(localBooking)
    return localBooking
  }
}

/**
 * fetchMyBookings(token)
 *
 * Fetches bookings for the logged-in user using their JWT session token.
 */
export async function fetchMyBookings(token) {
  const res = await fetch('/api/bookings/my', {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Failed to fetch bookings')
  return data
}

/**
 * fetchAllBookings(adminToken, params)
 * params: { page, limit, status, serviceType, search, dateFrom, dateTo }
 */
export async function fetchAllBookings(adminToken, params = {}) {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v != null && v !== ''))
  ).toString()

  const res = await fetch(`/api/bookings/all${qs ? `?${qs}` : ''}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Failed to fetch bookings')
  return data
}

/**
 * updateBookingStatus(adminToken, bookingId, { status, adminNote })
 */
export async function updateBookingStatus(adminToken, bookingId, updates) {
  const res = await fetch(`/api/bookings/${bookingId}`, {
    method:  'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify(updates),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Update failed')
  return data
}

/**
 * cancelBooking(sessionToken, bookingId)
 * Users cancel their own booking — server validates ownership via JWT phone.
 */
export async function cancelBooking(sessionToken, bookingId) {
  const res = await fetch(`/api/bookings/${bookingId}`, {
    method:  'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({ status: 'Cancelled' }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Cancel failed')
  return data
}
