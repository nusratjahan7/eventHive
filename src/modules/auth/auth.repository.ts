import type { Pool, PoolClient } from "pg";
import { pool } from "../../config/db";

type Database = Pool | PoolClient;

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

export async function findUserByEmail(
  email: string,
  db: Database = pool,
): Promise<User | null> {
  const result = await db.query<User>(
    `SELECT id, name, email, password, role
     FROM users
     WHERE email = $1`,
    [email],
  );

  return result.rows[0] ?? null;
}

export async function createUser(
  name: string,
  email: string,
  passwordHash: string,
  role: "attendee" | "organizer",
  db: Database = pool,
): Promise<User> {
  const result = await db.query<User>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, password, role`,
    [name, email, passwordHash, role],
  );

  return result.rows[0];
}

export async function findUserById(
  id: number,
  db: Database = pool,
): Promise<User | null> {
  const result = await db.query<User>(
    `SELECT id, name, email, password, role
     FROM users
     WHERE id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
}
