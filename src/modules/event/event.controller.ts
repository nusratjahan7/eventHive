import type { Request, RequestHandler } from "express";
import { sendSuccess } from "../../utils/response";
import { AppError } from "../../utils/AppError";

import {
  createEventForOrganizer,
  deleteEventByOwner,
  getEventById,
  getEvents,
  updateEventByOwner,
} from "./event.service";
import { parseId } from "../../middleware/parseId";

function getAuthenticatedUserId(req: Request): number {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  return req.user.id;
}

export const createEventController: RequestHandler = async (req, res, next) => {
  try {
    const event = await createEventForOrganizer(
      req.body,
      getAuthenticatedUserId(req),
    );
    sendSuccess(res, 201, "Event created successfully", event);
  } catch (err) {
    next(err);
  }
};

export const listEventsController: RequestHandler = async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;

    const events = await getEvents(search);
    sendSuccess(res, 200, "Events retrieved successfully", events);
  } catch (err) {
    next(err);
  }
};

export const getEventController: RequestHandler<{ id: string }> = async (
  req,
  res,
  next,
) => {
  try {
    const event = await getEventById(parseId(req.params.id));
    sendSuccess(res, 200, "Event retrieved successfully", event);
  } catch (err) {
    next(err);
  }
};

export const updateEventController: RequestHandler<{ id: string }> = async (
  req,
  res,
  next,
) => {
  try {
    const event = await updateEventByOwner(
      parseId(req.params.id),
      getAuthenticatedUserId(req),
      req.body,
    );

    sendSuccess(res, 200, "Event updated successfully", event);
  } catch (err) {
    next(err);
  }
};

export const deleteEventController: RequestHandler<{ id: string }> = async (
  req,
  res,
  next,
) => {
  try {
    await deleteEventByOwner(
      parseId(req.params.id),
      getAuthenticatedUserId(req),
    );
    sendSuccess(res, 200, "Event deleted successfully", null);
  } catch (err) {
    next(err);
  }
};
