import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";

try {
  await connectDatabase();
  process.stdout.write("MongoDB connection successful.\n");
} catch (error: unknown) {
  const errorType = error instanceof Error ? error.name : "UnknownError";
  process.stderr.write(
    `MongoDB connection failed (${errorType}). Check availability and MONGODB_URI.\n`,
  );
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
