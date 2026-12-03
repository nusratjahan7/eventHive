import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";

import { AppError } from "../../utils/AppError";
import { LoginInput, SignupInput } from "./auth.schema";
import { createUser, findUserByEmail } from "./auth.repository";
import { env } from "../../config";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "attendee" | "organizer";
}

export interface AuthResult {
  token: string;
  user: AuthUser;
}

function publicUser(user: {
  id: number;
  name: string;
  email: string;
  role: "attendee" | "organizer";
}): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function signup(input: SignupInput): Promise<AuthResult> {
  const existing = await findUserByEmail(input.email);

  if (existing) {
    throw new AppError(409, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await createUser(
    input.name,
    input.email,
    passwordHash,
    input.role ?? "attendee",
  );

  return {
    token: createToken(user.id),
    user: publicUser(user),
  };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await findUserByEmail(input.email);

  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    throw new AppError(401, "Invalid email or password");
  }

  return {
    token: createToken(user.id),
    user: publicUser(user),
  };
}

function createToken(userId: number): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };

  return jwt.sign({ userId }, env.JWT_SECRET, options);
}
