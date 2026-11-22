import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { apiRouter } from "./routes/api.routes.js";

export const app = express();

app.disable("x-powered-by");
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  }),
);
app.use(
  express.json({
    limit: "1mb",
    verify: (_req, _res, buf) => {
      (_req as { rawBody?: Buffer }).rawBody = buf;
    },
  }),
);
app.use("/api", apiRouter);
app.use((_request, response) => {
  response.status(404).json({ error: "API route not found." });
});
app.use(errorHandler);
