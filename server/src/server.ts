import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

async function startServer(): Promise<void> {
  await connectDatabase();

  app.listen(env.port, () => {
    process.stdout.write(`SalonBook API listening on port ${env.port}.\n`);
  });
}

startServer().catch((error: unknown) => {
  const errorType = error instanceof Error ? error.name : "UnknownError";
  process.stderr.write(
    `Server startup failed (${errorType}). Check MongoDB availability and MONGODB_URI.\n`,
  );
  process.exitCode = 1;
});
