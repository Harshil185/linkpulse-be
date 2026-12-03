import { Router, Request, Response, NextFunction } from "express";
import crypto from 'crypto';
import z from "zod";
import { Link } from "../models/link.model";

export const linkRouter = Router();

const RESERVED_CODES = new Set(['api', 'health', 'docs', 'assets']);

const createLinkSchema = z.object({
  originalUrl: z
    .string()
    .url("Must be a valid URL")
    .refine(
      (url) => url.startsWith("http://") || url.startsWith("https://"),
      "URL must start with http:// or https://",
    ),
  customAlias: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{3,20}$/, 'Alias must be 3–20 alphanumeric, dash, or underscore characters')
    .refine((alias) => !RESERVED_CODES.has(alias.toLowerCase()), "This alias is reserved and cannot be used")
    .optional(),
  expiresInHours: z.number().positive().max(8760).optional(),
});

function generateShortCode(): string {
  return crypto.randomBytes(5).toString('base64url').slice(0, 6);
}

// POST /api/links - Create a short link
linkRouter.post("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { originalUrl, customAlias, expiresInHours } = createLinkSchema.parse(req.body);
        const shortCode = customAlias ?? generateShortCode();
        const expiresAt = expiresInHours ? new Date(Date.now() + expiresInHours * 60 * 60 * 1000) : null;

        const link = await Link.create({
            shortCode,
            originalUrl,
            expiresAt,
        });

        const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 4000}`.replace(/\/$/, '');
        res.status(201).json({
            shortCode: link.shortCode,
            shortUrl: `${baseUrl}/${link.shortCode}`,
            originalUrl: link.originalUrl,
            expiresAt: link.expiresAt,
            createdAt: link.createdAt,
        });
    } catch (err) {
        next(err);
    }
});

// GET /api/links/:shortCode/stats - Get click analytics
linkRouter.get("/:shortCode/stats", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { shortCode } = req.params;
        const link = await Link.findOne({ shortCode }).lean();

        if (!link) {
            return res.status(404).json({ error: "Short link not found" });
        }

        const isExpired = Boolean(link.expiresAt && link.expiresAt.getTime() < Date.now());
        const baseUrl = (process.env.BASE_URL || `http://localhost:${process.env.PORT || 4000}`).replace(/\/$/, '');

        res.status(200).json({
            shortCode: link.shortCode,
            shortUrl: `${baseUrl}/${link.shortCode}`,
            originalUrl: link.originalUrl,
            clicks: link.clicks,
            isExpired,
            expiresAt: link.expiresAt,
            createdAt: link.createdAt,
            recentClicks: link.recentClicks,
        });
    } catch (err) {
        next(err);
    }
});
