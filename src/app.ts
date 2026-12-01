import express, { Request, Response } from "express";
import helmet from "helmet";
import cors from "cors";
import { getDBStatus } from "./config/db";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  const db = getDBStatus();
  const statusCode = db === "connected" ? 200 : 503;

  res.status(statusCode).json({
    status: db === "connected" ? "ok" : "error",
    db,
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
