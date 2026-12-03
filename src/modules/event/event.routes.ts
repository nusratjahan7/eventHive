import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import {
  createEventController,
  deleteEventController,
  getEventController,
  listEventsController,
  updateEventController,
} from "./event.controller";
import { createEventSchema, updateEventSchema } from "./event.schema";

const router = Router();

router.get("/", listEventsController);
router.get("/:id", getEventController);

router.post(
  "/",
  authenticate,
  requireRole("organizer"),
  validateBody(createEventSchema),
  createEventController,
);

router.patch(
  "/:id",
  authenticate,
  requireRole("organizer"),
  validateBody(updateEventSchema),
  updateEventController,
);

router.delete(
  "/:id",
  authenticate,
  requireRole("organizer"),
  deleteEventController,
);

export default router;
