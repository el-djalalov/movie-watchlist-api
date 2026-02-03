import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, disconnectDB } from './config/prisma.js';
// Import Middleware
import { apiLimiter } from './middleware/rateLimiter.js';
import { httpLogger, logger } from './middleware/logger.js';
import { errorMiddleware, notFoundHandler } from './middleware/errorMiddleware.js';
// Import Routes
import movieRoutes from './routes/movieRoutes.js';
import authRoutes from './routes/authRoutes.js';
import watchlistRoutes from './routes/watchlistRoutes.js';
// Import Config
import { setupSwagger } from './config/swagger.js';

connectDB();
const app = express();

// Security & parsing middleware
app.use( cors( {
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
} ) );
app.use( express.json( { limit: '10kb' } ) ); // Body size limit
app.use( express.urlencoded( { extended: true, limit: '10kb' } ) );

// Request logging
app.use( httpLogger );

// Rate limiting - apply to all API routes
app.use( '/auth', apiLimiter );
app.use( '/movies', apiLimiter );
app.use( '/watchlist', apiLimiter );

// Health check endpoint (not rate limited)
app.get( '/health', ( req, res ) => {
  res.json( { status: 'ok', timestamp: new Date().toISOString() } );
} );

// Setup Swagger documentation
setupSwagger( app );

// API routes
app.use( '/movies', movieRoutes );
app.use( '/auth', authRoutes );
app.use( '/watchlist', watchlistRoutes );

// 404 handler for unmatched routes
app.use( notFoundHandler );

// Global error handler - MUST be last
app.use( errorMiddleware );

const PORT = process.env.PORT || 5001;
const server = app.listen( PORT, () => {
  logger.info( `Server running on port ${PORT}` );
  logger.info( `API docs available at http://localhost:${PORT}/api-docs` );
} );

// Export app for testing
export { app };

// Handle unhandled promise rejections (e.g. DB connection errors)
process.on( 'unhandledRejection', async ( err ) => {
  logger.error( { err }, 'Unhandled rejection' );
  server.close( async () => {
    await disconnectDB();
  } );
  process.exit( 1 );
} );

// Handle uncaught exceptions
process.on( 'uncaughtException', async ( err ) => {
  logger.error( { err }, 'Uncaught exception' );
  server.close( async () => {
    await disconnectDB();
  } );
  process.exit( 1 );
} );

// Handle SIGTERM for graceful shutdown
process.on( 'SIGTERM', async () => {
  logger.info( 'SIGTERM received, shutting down gracefully' );
  server.close( async () => {
    await disconnectDB();
  } );
  process.exit( 0 );
} );
