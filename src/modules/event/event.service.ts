import { AppError } from "../../utils/AppError";
import {
  createEvent,
  deleteEvent,
  findEventById,
  listEvents,
  updateEvent,
} from "./event.repository";
import { CreateEventInput, UpdateEventInput } from "./event.schema";

export async function createEventForOrganizer(
  input: CreateEventInput,
  organizerId: number,
) {
  return createEvent(input, organizerId);
}

export async function getEvents(search?: string) {
  return listEvents(search);
}

export async function getEventById(id: number) {
  const event = await findEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
}

export async function updateEventByOwner(
  id: number,
  organizerId: number,
  input: UpdateEventInput,
) {
  const event = await findEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "Only the event owner can update this event");
  }

  if (
    input.total_seats !== undefined &&
    input.total_seats < event.available_seats
  ) {
    throw new AppError(
      400,
      "Total seats cannot be less than the currently available seats",
    );
  }

  return updateEvent(id, input);
}

export async function deleteEventByOwner(id: number, organizerId: number) {
  const event = await findEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "Only the event owner can delete this event");
  }

  await deleteEvent(id);
}
