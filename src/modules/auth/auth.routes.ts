import { Router } from "express";
import { validateBody } from "../../middleware/validate.middleware";
import { loginSchema, signupSchema } from "./auth.schema";
import { loginController, signupController } from "./auth.controller";

const router = Router();

router.post("/signup", validateBody(signupSchema), signupController);
router.post("/login", validateBody(loginSchema), loginController);

export default router;
