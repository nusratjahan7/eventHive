import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { initDB } from "./config/db";
import authRoutes from "./modules/auth/auth.routes";
import eventRoutes from "./modules/event/event.routes";
import bookingRoutes from "./modules/booking/booking.routes";

const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use((_req, _res, next) => {
  initDB().then(
    () => next(),
    (error: unknown) => next(error),
  );
});

// console.log(pool);

app.get("/", (req: Request, res: Response) => {
  // console.log(req);
  // res.send("This is root route!");
  res.status(200).json({
    success: true,
    message: "This is root route!",
    author: "PH",
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);

app.use("/api/v1/bookings", bookingRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
export default app;
