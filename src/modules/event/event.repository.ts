import type { Pool, PoolClient } from "pg";
import { pool } from "../../config/db";
import type { CreateEventInput, UpdateEventInput } from "./event.schema";

type Database = Pool | PoolClient;

export interface EventRecord {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export async function createEvent(
  input: CreateEventInput,
  organizerId: number,
  db: Database = pool,
): Promise<EventRecord> {
  const result = await db.query<EventRecord>(
    `INSERT INTO events
      (title, description, category, date, location,
       total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      organizerId,
    ],
  );

  return result.rows[0];
}

export async function listEvents(
  search: string | undefined,
  db: Database = pool,
): Promise<EventRecord[]> {
  const result = await db.query<EventRecord>(
    `SELECT *
     FROM events
     WHERE ($1::TEXT IS NULL OR
            title ILIKE '%' || $1 || '%' OR
            category ILIKE '%' || $1 || '%')
     ORDER BY date ASC`,
    [search || null],
  );

  return result.rows;
}

export async function findEventById(
  id: number,
  db: Database = pool,
): Promise<EventRecord | null> {
  const result = await db.query<EventRecord>(
    "SELECT * FROM events WHERE id = $1",
    [id],
  );

  return result.rows[0] ?? null;
}

export async function updateEvent(
  id: number,
  input: UpdateEventInput,
  db: Database = pool,
): Promise<EventRecord | null> {
  const allowedFields = {
    title: "title",
    description: "description",
    category: "category",
    date: "date",
    location: "location",
    total_seats: "total_seats",
    price: "price",
  } as const;

  const entries = Object.entries(input).filter(
    ([, value]) => value !== undefined,
  );

  if (entries.length === 0) return findEventById(id, db);

  const setClauses: string[] = [];
  const values: unknown[] = [];

  entries.forEach(([key, value], index) => {
    const column = allowedFields[key as keyof typeof allowedFields];
    setClauses.push(`${column} = $${index + 1}`);
    values.push(value);
  });

  values.push(id);

  const result = await db.query<EventRecord>(
    `UPDATE events
     SET ${setClauses.join(", ")},
         updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );

  return result.rows[0] ?? null;
}

export async function deleteEvent(
  id: number,
  db: Database = pool,
): Promise<boolean> {
  const result = await db.query("DELETE FROM events WHERE id = $1", [id]);

  return (result.rowCount ?? 0) > 0;
}
