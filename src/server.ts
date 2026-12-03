import app from "./app";
import { env } from "./config";
import { initDB } from "./config/db";

const main = async () => {
  initDB();
  app.listen(env.PORT, () => {
    console.log(`The Express server is running on the port ${env.PORT}`);
  });
};

main();
