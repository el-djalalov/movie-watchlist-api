/**
 * Global Error Handling Middleware
 * Provides centralized error handling with consistent JSON responses
 */

/**
 * Custom Application Error class for operational errors
 * Extends native Error to include status code and operational flag
 */
class AppError extends Error {
  constructor( message, statusCode ) {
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
const handleZodError = ( err ) => {
  const messages = err.issues?.map( issue => issue.message ).join( ', ' ) || err.message;
  return new AppError( messages, 400 );
};

/**
 * Handle Prisma database errors
 */
const handlePrismaError = ( err ) => {
  switch ( err.code ) {
    case 'P2002': // Unique constraint violation
      return new AppError( 'A record with this value already exists', 409 );
    case 'P2025': // Record not found
      return new AppError( 'Resource not found', 404 );
    case 'P2003': // Foreign key constraint
      return new AppError( 'Related resource not found', 400 );
    default:
      return new AppError( 'Database operation failed', 500 );
  }
};

/**
 * Handle JWT errors
 */
const handleJWTError = () => new AppError( 'Invalid token. Please log in again', 401 );
const handleJWTExpiredError = () => new AppError( 'Your token has expired. Please log in again', 401 );

/**
 * Send error response for development environment
 * Includes full stack trace and error details
 */
const sendErrorDev = ( err, res ) => {
  res.status( err.statusCode ).json( {
    status: err.status,
    message: err.message,
    error: err,
    stack: err.stack
  } );
};

/**
 * Send error response for production environment
 * Hides internal details, shows only operational errors
 */
const sendErrorProd = ( err, res ) => {
  // Operational, trusted error: send message to client
  if ( err.isOperational ) {
    res.status( err.statusCode ).json( {
      status: err.status,
      message: err.message
    } );
  } else {
    // Programming or unknown error: don't leak details
    console.error( 'ERROR:', err );
    res.status( 500 ).json( {
      status: 'error',
      message: 'Something went wrong'
    } );
  }
};

/**
 * Global error handling middleware
 * Must be placed LAST after all routes
 * Express signature: (err, req, res, next)
 */
const errorMiddleware = ( err, req, res, next ) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  const nodeEnv = process.env.NODE_ENV || 'development';

  if ( nodeEnv === 'development' ) {
    sendErrorDev( err, res );
  } else {
    // Create a copy of error to avoid mutating original
    let error = { ...err, message: err.message, name: err.name };

    // Handle specific error types
    if ( err.name === 'ZodError' ) error = handleZodError( err );
    if ( err.code?.startsWith?.( 'P' ) ) error = handlePrismaError( err );
    if ( err.name === 'JsonWebTokenError' ) error = handleJWTError();
    if ( err.name === 'TokenExpiredError' ) error = handleJWTExpiredError();

    sendErrorProd( error, res );
  }
};

/**
 * 404 Not Found handler for unmatched routes
 * Should be placed AFTER all routes but BEFORE errorMiddleware
 */
const notFoundHandler = ( req, res, next ) => {
  next( new AppError( `Cannot find ${req.originalUrl} on this server`, 404 ) );
};

export { AppError, errorMiddleware, notFoundHandler };
