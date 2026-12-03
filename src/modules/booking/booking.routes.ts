import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import {
  cancelBookingController,
  createBookingController,
  listBookingsController,
} from "./booking.controller";
import { createBookingSchema } from "./booking.schema";

const router = Router();

router.use(authenticate);

router.post("/", validateBody(createBookingSchema), createBookingController);

router.get("/", listBookingsController);

router.patch("/:id/cancel", cancelBookingController);

export default router;
