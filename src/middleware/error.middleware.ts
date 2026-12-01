import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction): void {
    if (err instanceof ZodError) {
        console.error('Validation error:', err);
        res.status(400).json({
            error: 'Validation failed',
            details: err.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message
            })),
        });
        return;
    }

    if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        (err as { code?: number }).code === 11000
    ) {
        res.status(409).json({ error: 'That short code or custom alias is already in use' });
        return;
    }

    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
};