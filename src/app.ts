import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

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
app.use(notFoundHandler);
app.use(errorHandler);
export default app;
