import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config";
import { AppError } from "../utils/AppError";
import { findUserById } from "../modules/auth/auth.repository";

interface JwtPayload {
  userId: number;
}

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new AppError(401, "Authorization header is required");
    }

    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : authorization;

    if (!token) {
      throw new AppError(401, "Authentication token is required");
    }

    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    const user = await findUserById(payload.userId);

    if (!user) {
      throw new AppError(401, "User no longer exists");
    }

    req.user = {
      id: user.id,
      role: user.role,
    };

    next();
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      next(new AppError(401, "Invalid or expired token"));
      return;
    }

    next(err);
  }
};

export function requireRole(
  ...roles: Array<"attendee" | "organizer">
): RequestHandler {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new AppError(403, "You do not have permission for this action"));
      return;
    }

    next();
  };
}
