import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import Booking from '@/models/Booking'
import { verifyAdminToken, verifySessionToken } from '@/lib/authUtils'

const ALLOWED_STATUSES = ['Pending Payment', 'Confirmed', 'Processing', 'Completed', 'Cancelled']

// ── PATCH /api/bookings/[id] — Update booking status + adminNote ──
export async function PATCH(request, { params }) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.slice(7)
    const adminPayload = verifyAdminToken(token)
    const userPayload  = !adminPayload ? verifySessionToken(token) : null

    if (!adminPayload && !userPayload) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 })
    }

    await connectDB()
    const { id } = await params
    const body   = await request.json()
    const { status, adminNote } = body

    if (status && !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: `Invalid status. Allowed: ${ALLOWED_STATUSES.join(', ')}` }, { status: 400 })
    }

    // ── Users can ONLY cancel their OWN bookings ──
    if (userPayload && !adminPayload) {
      const phone = userPayload.phone.replace(/\D/g, '').slice(-10)
      const booking = await Booking.findOne({ bookingId: id })
      if (!booking) return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
      if (booking.phone !== phone) {
        return NextResponse.json({ error: 'You can only cancel your own bookings' }, { status: 403 })
      }
      // Users can only set status to Cancelled
      if (status !== 'Cancelled') {
        return NextResponse.json({ error: 'Users can only cancel bookings' }, { status: 403 })
      }
      // Cannot cancel already completed or already cancelled
      if (['Completed', 'Cancelled'].includes(booking.status)) {
        return NextResponse.json({ error: `Cannot cancel a booking that is already ${booking.status}` }, { status: 400 })
      }
      booking.status = 'Cancelled'
      await booking.save()
      return NextResponse.json({ success: true, booking })
    }

    // ── Admin: full update ──
    const updateFields = {}
    if (status)                     updateFields.status    = status
    if (adminNote !== undefined)    updateFields.adminNote = String(adminNote).slice(0, 500)

    const booking = await Booking.findOneAndUpdate(
      { bookingId: id },
      { $set: updateFields },
      { new: true }
    )

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, booking })

  } catch (err) {
    console.error('[bookings/[id]] PATCH Error:', err)
    return NextResponse.json({ error: 'Update failed. Please try again.' }, { status: 500 })
  }
}

// ── GET /api/bookings/[id] — Get single booking (admin or owner of booking) ──
export async function GET(request, { params }) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const token = authHeader.slice(7)
    const adminPayload = verifyAdminToken(token)
    const userPayload  = !adminPayload ? verifySessionToken(token) : null

    if (!adminPayload && !userPayload) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 })
    }

    await connectDB()
    const { id } = await params
    const booking = await Booking.findOne({ bookingId: id }).lean()

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    // Users can only view their own booking
    if (userPayload && !adminPayload) {
      const phone = userPayload.phone.replace(/\D/g, '').slice(-10)
      if (booking.phone !== phone) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 })
      }
    }

    return NextResponse.json({ success: true, booking })

  } catch (err) {
    console.error('[bookings/[id]] GET Error:', err)
    return NextResponse.json({ error: 'Failed to fetch booking.' }, { status: 500 })
  }
}
