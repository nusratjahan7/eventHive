import { AppError } from "../../utils/AppError";

import { CreateBookingInput } from "./booking.schema";
import {
  cancelBooking,
  createBooking,
  listBookingsByAttendee,
} from "./ooking.repository";

export async function bookEvent(attendeeId: number, input: CreateBookingInput) {
  try {
    return await createBooking(attendeeId, input.event_id, input.tickets);
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "EVENT_NOT_FOUND") {
        throw new AppError(404, "Event not found");
      }

      if (err.message === "NOT_ENOUGH_SEATS") {
        throw new AppError(409, "Not enough seats available");
      }
    }

    throw err;
  }
}

export async function getMyBookings(attendeeId: number) {
  return listBookingsByAttendee(attendeeId);
}

export async function cancelMyBooking(bookingId: number, attendeeId: number) {
  try {
    const booking = await cancelBooking(bookingId, attendeeId);

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    return booking;
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "FORBIDDEN") {
        throw new AppError(403, "Only the booking owner can cancel it");
      }

      if (err.message === "ALREADY_CANCELLED") {
        throw new AppError(409, "Booking is already cancelled");
      }
    }

    throw err;
  }
}
