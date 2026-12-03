import app from "./app";
import { env } from "./config";
import { initDB } from "./config/db";

const main = async () => {
  await initDB();
  app.listen(env.PORT, () => {
    console.log(`The Express server is running on the port ${env.PORT}`);
  });
};

main().catch((error: unknown) => {
  console.error("Server startup failed:", error);
  process.exitCode = 1;
});
