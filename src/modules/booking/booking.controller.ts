import { RequestHandler } from "express";
import { sendSuccess } from "../../utils/response";

import { bookEvent, cancelMyBooking, getMyBookings } from "./booking.service";
import { parseId } from "../../middleware/parseId";

export const createBookingController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const booking = await bookEvent(req.user!.id, req.body);
    sendSuccess(res, 201, "Booking created successfully", booking);
  } catch (err) {
    next(err);
  }
};

export const listBookingsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const bookings = await getMyBookings(req.user!.id);
    sendSuccess(res, 200, "Bookings retrieved successfully", bookings);
  } catch (err) {
    next(err);
  }
};

export const cancelBookingController: RequestHandler<{ id: string }> = async (
  req,
  res,
  next,
) => {
  try {
    const booking = await cancelMyBooking(parseId(req.params.id), req.user!.id);

    sendSuccess(res, 200, "Booking cancelled successfully", booking);
  } catch (err) {
    next(err);
  }
};
