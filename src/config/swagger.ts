export const swaggerDocument = {
  openapi: "3.0.3",
  info: {
    title: "LinkPulse API",
    version: "1.0.0",
    description:
      "URL shortener and click analytics API built with Node.js, Express, TypeScript, and MongoDB Atlas (TTL auto-expiration + atomic click tracking).",
  },
  servers: [
    {
      url:
        process.env.BASE_URL || `http://localhost:${process.env.PORT || 4000}`,
      description: "Active server",
    },
  ],
  paths: {
    "/health": {
      get: {
        summary: "Health check & database status",
        tags: ["System"],
        responses: {
          "200": { description: "API and MongoDB are healthy" },
          "503": { description: "Database disconnected" },
        },
      },
    },
    '/api/links': {
      post: {
        summary: 'Create a short link',
        tags: ['Links'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['originalUrl'],
                properties: {
                  originalUrl: {
                    type: 'string',
                    example: 'https://github.com/Harshil185',
                  },
                  customAlias: {
                    type: 'string',
                    example: 'my-github',
                    description: 'Optional 3–20 character custom alias',
                  },
                  expiresInHours: {
                    type: 'number',
                    example: 24,
                    description: 'Optional TTL expiration in hours (max 8760)',
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Short link created' },
          '400': { description: 'Validation error' },
          '409': { description: 'Custom alias already in use' },
        },
      },
    },
    "/api/links/{shortCode}/stats": {
      get: {
        summary: "Get click analytics for a short link",
        tags: ["Links"],
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string", example: "my-github" },
          },
        ],
        responses: {
          "200": { description: "Click analytics retrieved successfully" },
          "404": { description: "Short link not found" },
        },
      },
    },
    "/{shortCode}": {
      get: {
        summary: "Redirect to original URL and record click",
        description:
          'Open this URL directly in a new browser tab to test the 302 redirect (Swagger UI fetch cannot follow cross-origin redirects due to browser CORS).',
        tags: ["Redirect"],
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string", example: "my-github" },
          },
        ],
        responses: {
          "302": { description: "Redirect to original URL" },
          "404": { description: "Short link not found" },
          "410": { description: "Short link has expired" },
        },
      },
    },
  },
};
