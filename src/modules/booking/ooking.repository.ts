import { pool, withTransaction } from "../../config/db";
import type { Queryable } from "../../config/db";

export interface BookingRecord {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}

export async function createBooking(
  attendeeId: number,
  eventId: number,
  tickets: number,
): Promise<BookingRecord> {
  return withTransaction(async (client) => {
    const eventResult = await client.query<{
      id: number;
      available_seats: number;
      price: string;
    }>(
      `SELECT id, available_seats, price
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    if (tickets > event.available_seats) {
      throw new Error("NOT_ENOUGH_SEATS");
    }

    const bookingResult = await client.query<BookingRecord>(
      `INSERT INTO bookings
        (event_id, attendee_id, tickets_booked,
         total_price, status)
       VALUES (
         $1, $2, $3,
         (SELECT price * $3 FROM events WHERE id = $1),
         'confirmed'
       )
       RETURNING *`,
      [eventId, attendeeId, tickets],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = NOW()
       WHERE id = $2`,
      [tickets, eventId],
    );

    return bookingResult.rows[0];
  });
}

export async function listBookingsByAttendee(
  attendeeId: number,
  db: Queryable = pool,
): Promise<BookingRecord[]> {
  const result = await db.query<BookingRecord>(
    `SELECT *
     FROM bookings
     WHERE attendee_id = $1
     ORDER BY created_at DESC`,
    [attendeeId],
  );

  return result.rows;
}

export async function cancelBooking(
  bookingId: number,
  attendeeId: number,
): Promise<BookingRecord | null> {
  return withTransaction(async (client) => {
    const bookingResult = await client.query<BookingRecord>(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    const booking = bookingResult.rows[0];

    if (!booking) return null;

    if (booking.attendee_id !== attendeeId) {
      throw new Error("FORBIDDEN");
    }

    if (booking.status === "cancelled") {
      throw new Error("ALREADY_CANCELLED");
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    const result = await client.query<BookingRecord>(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    return result.rows[0];
  });
}
