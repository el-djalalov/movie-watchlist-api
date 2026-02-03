import swaggerJsdoc, { type Options } from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import type { Application, Request, Response } from 'express';

const options: Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Movie Watchlist API',
      version: '1.0.0',
      description: 'A REST API for managing movies and watchlists',
      contact: {
        name: 'API Support'
      }
    },
    servers: [
      {
        url: 'http://localhost:5001',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Movie: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            overview: { type: 'string' },
            releaseYear: { type: 'integer' },
            genre: { type: 'array', items: { type: 'string' } },
            runtime: { type: 'integer' },
            posterUrl: { type: 'string', format: 'uri' },
            createdBy: { type: 'string', format: 'uuid' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        WatchlistItem: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            movieId: { type: 'string', format: 'uuid' },
            status: { type: 'string', enum: ['PLANNED', 'WATCHING', 'COMPLETED', 'DROPPED'] },
            rating: { type: 'integer', minimum: 1, maximum: 10 },
            notes: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['fail', 'error'] },
            message: { type: 'string' }
          }
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
            totalPages: { type: 'integer' }
          }
        }
      }
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Movies', description: 'Movie management endpoints' },
      { name: 'Watchlist', description: 'Watchlist management endpoints' }
    ]
  },
  apis: ['./src/routes/*.ts']
};

const swaggerSpec = swaggerJsdoc( options );

export const setupSwagger = ( app: Application ): void => {
  // Swagger UI
  app.use( '/api-docs', swaggerUi.serve, swaggerUi.setup( swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Movie Watchlist API Docs'
  } ) );

  // JSON spec endpoint
  app.get( '/api-docs.json', ( _req: Request, res: Response ) => {
    res.setHeader( 'Content-Type', 'application/json' );
    res.send( swaggerSpec );
  } );
};
