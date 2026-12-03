import { initDB } from "./config/db";

initDB().catch((error: unknown) => {
  console.error("Database initialization failed:", error);
  process.exitCode = 1;
});
