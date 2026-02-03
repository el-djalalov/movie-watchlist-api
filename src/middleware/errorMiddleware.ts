import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import type { ZodError } from 'zod';

interface PrismaError extends Error {
  code?: string;
}

/**
 * Custom Application Error class for operational errors
 */
export class AppError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;

  constructor( message: string, statusCode: number ) {
    super( message );
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith( '4' ) ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace( this, this.constructor );
  }
}

/**
 * Handle Zod validation errors
 */
const handleZodError = ( err: ZodError ): AppError => {
  const messages = err.issues?.map( ( issue ) => issue.message ).join( ', ' ) || err.message;
  return new AppError( messages, 400 );
};

/**
 * Handle Prisma database errors
 */
const handlePrismaError = ( err: PrismaError ): AppError => {
  switch ( err.code ) {
    case 'P2002':
      return new AppError( 'A record with this value already exists', 409 );
    case 'P2025':
      return new AppError( 'Resource not found', 404 );
    case 'P2003':
      return new AppError( 'Related resource not found', 400 );
    default:
      return new AppError( 'Database operation failed', 500 );
  }
};

/**
 * Handle JWT errors
 */
const handleJWTError = (): AppError => new AppError( 'Invalid token. Please log in again', 401 );
const handleJWTExpiredError = (): AppError =>
  new AppError( 'Your token has expired. Please log in again', 401 );

/**
 * Send error response for development environment
 */
const sendErrorDev = ( err: AppError, res: Response ): void => {
  res.status( err.statusCode ).json( {
    status: err.status,
    message: err.message,
    error: err,
    stack: err.stack
  } );
};

/**
 * Send error response for production environment
 */
const sendErrorProd = ( err: AppError, res: Response ): void => {
  if ( err.isOperational ) {
    res.status( err.statusCode ).json( {
      status: err.status,
      message: err.message
    } );
  } else {
    console.error( 'ERROR:', err );
    res.status( 500 ).json( {
      status: 'error',
      message: 'Something went wrong'
    } );
  }
};

/**
 * Global error handling middleware
 */
export const errorMiddleware: ErrorRequestHandler = (
  err: Error & { statusCode?: number; status?: string; isOperational?: boolean; code?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const status = err.status || 'error';

  const appError = new AppError( err.message, statusCode );
  appError.stack = err.stack;
  // Only mark as operational if explicitly set, otherwise treat as programming error
  appError.isOperational = err.isOperational === true;

  const nodeEnv = process.env.NODE_ENV || 'development';

  if ( nodeEnv === 'development' ) {
    sendErrorDev( appError, res );
  } else {
    let error = appError;

    if ( err.name === 'ZodError' ) error = handleZodError( err as unknown as ZodError );
    if ( err.code?.startsWith?.( 'P' ) ) error = handlePrismaError( err as PrismaError );
    if ( err.name === 'JsonWebTokenError' ) error = handleJWTError();
    if ( err.name === 'TokenExpiredError' ) error = handleJWTExpiredError();

    sendErrorProd( error, res );
  }
};

/**
 * 404 Not Found handler for unmatched routes
 */
export const notFoundHandler = ( req: Request, _res: Response, next: NextFunction ): void => {
  next( new AppError( `Cannot find ${req.originalUrl} on this server`, 404 ) );
};
