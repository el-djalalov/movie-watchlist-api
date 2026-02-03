import pino from 'pino';
import pinoHttp from 'pino-http';

/**
 * Pino logger instance
 * Fast, low-overhead structured logging
 */
export const logger = pino( {
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV === 'development'
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname'
        }
      }
    : undefined // Use default JSON transport in production
} );

/**
 * HTTP request logging middleware
 * Logs all incoming requests with timing
 */
export const httpLogger = pinoHttp( {
  logger,
  // Don't log health check endpoints
  autoLogging: {
    ignore: ( req ) => req.url === '/health'
  },
  // Custom log message
  customLogLevel: ( req, res, err ) => {
    if ( res.statusCode >= 500 || err ) return 'error';
    if ( res.statusCode >= 400 ) return 'warn';
    return 'info';
  },
  // Customize what's logged
  customProps: ( req ) => ( {
    userAgent: req.headers['user-agent'],
    userId: req.user?.id
  } ),
  // Redact sensitive data
  redact: ['req.headers.authorization', 'req.headers.cookie']
} );
