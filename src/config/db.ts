import { Pool, type PoolClient } from "pg";
import { env } from ".";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
});

export type Queryable = Pool | PoolClient;

export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function initializeDB(): Promise<void> {
  try {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL CHECK (length(trim(name)) > 0),
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) NOT NULL DEFAULT 'attendee'
            CHECK (role IN ('attendee', 'organizer')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        `);
    await pool.query(`
        CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL CHECK (length(trim(title)) > 0),
        description TEXT NOT NULL CHECK (length(trim(description)) > 0),
        category VARCHAR(100) NOT NULL CHECK (length(trim(category)) > 0),
        date TIMESTAMPTZ NOT NULL,
        location VARCHAR(255) NOT NULL CHECK (length(trim(location)) > 0),
        total_seats INTEGER NOT NULL CHECK (total_seats > 0),
        available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
        price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
        organizer_id INTEGER NOT NULL REFERENCES users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT events_available_le_total
        CHECK (available_seats <= total_seats)
        );
        `);
    await pool.query(`
        CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        attendee_id INTEGER NOT NULL REFERENCES users(id),
        tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
        total_price NUMERIC(12,2) NOT NULL CHECK (total_price >= 0),
        status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        `);
    await pool.query(`
        CREATE TABLE IF NOT EXISTS profile (
        id SERIAL PRIMARY KEY,
        user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
        bio TEXT,
        address TEXT,
        phone VARCHAR(15),
        gender VARCHAR(15),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        `);
    await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_events_created_at
        ON events (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_events_organizer
        ON events (organizer_id);
        CREATE INDEX IF NOT EXISTS idx_bookings_attendee
        ON bookings (attendee_id);
        CREATE INDEX IF NOT EXISTS idx_bookings_event_status
        ON bookings (event_id, status);
        `);

    console.log("Database connected!!");
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
}

let databaseInitialization: Promise<void> | undefined;

export function initDB(): Promise<void> {
  databaseInitialization ??= initializeDB().catch((error: unknown) => {
    databaseInitialization = undefined;
    throw error;
  });

  return databaseInitialization;
}
