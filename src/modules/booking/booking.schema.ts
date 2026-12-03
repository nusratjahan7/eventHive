import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z.coerce.number().int().positive("Event ID must be positive"),
  tickets: z.coerce.number().int().positive("Tickets must be positive"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
