import pino from 'pino';
import { pinoHttp, type HttpLogger } from 'pino-http';
import type { IncomingMessage, ServerResponse } from 'http';

/**
 * Pino logger instance
 */
export const logger = pino( {
  level: process.env.LOG_LEVEL || 'info',
  transport:
    process.env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname'
          }
        }
      : undefined
} );

/**
 * HTTP request logging middleware
 */
export const httpLogger: HttpLogger = pinoHttp( {
  logger,
  autoLogging: {
    ignore: ( req: IncomingMessage ) => req.url === '/health'
  },
  customLogLevel: (
    _req: IncomingMessage,
    res: ServerResponse,
    err: Error | undefined
  ): pino.Level => {
    if ( res.statusCode >= 500 || err ) return 'error';
    if ( res.statusCode >= 400 ) return 'warn';
    return 'info';
  },
  customProps: ( req: IncomingMessage ) => ( {
    userAgent: req.headers['user-agent'],
    userId: ( req as IncomingMessage & { user?: { id: string } } ).user?.id
  } ),
  redact: ['req.headers.authorization', 'req.headers.cookie']
} );
