import { Schema, model, Document } from 'mongoose';

export interface IClickLog {
    clickedAt: Date;
    userAgent: string;
    referer: string;
}

export interface ILink extends Document {
    shortCode: string;
    originalUrl: string;
    clicks: number;
    expiresAt?: Date | null;
    recentClicks: IClickLog[];
    createdAt: Date;
    updatedAt: Date;
}

const clickLogSchema = new Schema<IClickLog>(
    {
        clickedAt: { type: Date, default: Date.now },
        userAgent: { type: String, default: 'unknown' },
        referer: { type: String, default: 'direct' },
    },
    { _id: false }
);

const linkSchema = new Schema<ILink>(
    {
        shortCode: { type: String, required: true, unique: true, trim: true, index: true },
        originalUrl: { type: String, required: true, trim: true },
        clicks: { type: Number, default: 0 },
        expiresAt: { type: Date, default: null },
        recentClicks: { type: [clickLogSchema], default: [] }
    },
    { timestamps: true }
);

// MongoDB TTL index: automatically deletes documents once expiresAt is reached
linkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Link = model<ILink>('Link', linkSchema);