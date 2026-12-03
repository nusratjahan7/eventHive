import { RequestHandler } from "express";
import { sendSuccess } from "../../utils/response";
import { login, signup } from "./auth.service";

export const signupController: RequestHandler = async (req, res, next) => {
  try {
    const result = await signup(req.body);
    sendSuccess(res, 201, "Account created successfully", result);
  } catch (err) {
    next(err);
  }
};

export const loginController: RequestHandler = async (req, res, next) => {
  try {
    const result = await login(req.body);
    sendSuccess(res, 200, "Login successful", result);
  } catch (err) {
    next(err);
  }
};
