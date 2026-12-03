import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import cors from "cors";
import swaggerUi from 'swagger-ui-express';
import { getDBStatus } from "./config/db";
import { linkRouter } from "./routes/link.routes";
import { Link } from "./models/link.model";
import { errorHandler } from "./middleware/error.middleware";
import { swaggerDocument } from "./config/swagger";
import path from 'path';

export const app = express();

// Disable CSP so Swagger UI assets load cleanly on hosted HTTPS domains
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Root redirect -> interactive API docs
app.get("/", (_req: Request, res: Response) => {
  res.redirect("/docs");
});

// Serve static assets (logo & banner)
app.use('/assets', express.static(path.join(process.cwd(), 'public')));

// Swagger UI with custom title & favicon
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
  customSiteTitle: "LinkPulse API Docs",
  customfavIcon: "/assets/logo-icon.png",
}));

// Health check endpoint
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

// Link API endpoints
app.use("/api/links", linkRouter);

// Public redirect endpoint (must stay below /health, /docs, and /api/*)
app.get(
  "/:shortCode",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { shortCode } = req.params;
      const link = await Link.findOne({ shortCode }).lean();

      if (!link) {
        return res.status(404).json({ error: "Short link not found" });
      }

      if (link.expiresAt && link.expiresAt.getTime() < Date.now()) {
        return res.status(410).json({ error: "Short link has expired" });
      }

      // Atomic click increment + capped recentClicks array (latest 20 clicks)
      await Link.updateOne(
        { _id: link._id },
        {
          $inc: { clicks: 1 },
          $push: {
            recentClicks: {
              $each: [
                {
                  clickedAt: new Date(),
                  userAgent: req.headers["user-agent"] || "unknown",
                  referer: req.headers["referer"] || "direct",
                },
              ],
              $slice: -20,
            },
          },
        },
      );

      res.redirect(302, link.originalUrl);
    } catch (err) {
      next(err);
    }
  },
);

// Centralized error handling middleware
app.use(errorHandler);
