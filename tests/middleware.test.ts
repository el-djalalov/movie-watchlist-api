import { describe, it, expect, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { AppError, errorMiddleware, notFoundHandler } from '../src/middleware/errorMiddleware.js';

/**
 * Create type-safe mock Express objects for testing
 * These utilities provide properly typed mocks that satisfy Express interfaces
 */
function createMockRequest( overrides: Partial<Request> = {} ): Request {
  return {
    originalUrl: '/',
    ...overrides
  } as Request;
}

function createMockResponse(): Response & {
  status: ReturnType<typeof vi.fn>;
  json: ReturnType<typeof vi.fn>;
} {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn()
  };
  return res as Response & typeof res;
}

function createMockNext(): NextFunction & ReturnType<typeof vi.fn> {
  return vi.fn() as NextFunction & ReturnType<typeof vi.fn>;
}

describe( 'Error Middleware', () => {
  describe( 'AppError', () => {
    it( 'should create error with correct properties for 4xx status', () => {
      const error = new AppError( 'Not found', 404 );

      expect( error.message ).toBe( 'Not found' );
      expect( error.statusCode ).toBe( 404 );
      expect( error.status ).toBe( 'fail' );
      expect( error.isOperational ).toBe( true );
    } );

    it( 'should create error with correct properties for 5xx status', () => {
      const error = new AppError( 'Server error', 500 );

      expect( error.message ).toBe( 'Server error' );
      expect( error.statusCode ).toBe( 500 );
      expect( error.status ).toBe( 'error' );
      expect( error.isOperational ).toBe( true );
    } );

    it( 'should be instance of Error', () => {
      const error = new AppError( 'Test error', 400 );
      expect( error ).toBeInstanceOf( Error );
    } );
  } );

  describe( 'notFoundHandler', () => {
    it( 'should call next with AppError', () => {
      const req = createMockRequest( { originalUrl: '/test/path' } );
      const res = createMockResponse();
      const next = createMockNext();

      notFoundHandler( req, res, next );

      expect( next ).toHaveBeenCalledOnce();
      const calledArg = next.mock.calls[0]?.[0] as AppError;
      expect( calledArg ).toBeInstanceOf( AppError );
      expect( calledArg.statusCode ).toBe( 404 );
      expect( calledArg.message ).toContain( '/test/path' );
    } );
  } );

  describe( 'errorMiddleware', () => {
    it( 'should send error response in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const err = new AppError( 'Test error', 400 );
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorMiddleware( err, req, res, next );

      expect( res.status ).toHaveBeenCalledWith( 400 );
      expect( res.json ).toHaveBeenCalledWith(
        expect.objectContaining( {
          status: 'fail',
          message: 'Test error',
          stack: expect.any( String )
        } )
      );

      process.env.NODE_ENV = originalEnv;
    } );

    it( 'should send sanitized error in production for operational errors', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const err = new AppError( 'User-friendly message', 400 );
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorMiddleware( err, req, res, next );

      expect( res.status ).toHaveBeenCalledWith( 400 );
      expect( res.json ).toHaveBeenCalledWith( {
        status: 'fail',
        message: 'User-friendly message'
      } );

      process.env.NODE_ENV = originalEnv;
    } );

    it( 'should hide details for non-operational errors in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const err = new Error( 'Internal implementation detail' );
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      const consoleSpy = vi.spyOn( console, 'error' ).mockImplementation( () => {} );

      errorMiddleware( err, req, res, next );

      expect( res.status ).toHaveBeenCalledWith( 500 );
      expect( res.json ).toHaveBeenCalledWith( {
        status: 'error',
        message: 'Something went wrong'
      } );

      consoleSpy.mockRestore();
      process.env.NODE_ENV = originalEnv;
    } );

    it( 'should default to 500 status code if not set', () => {
      const err = new Error( 'Generic error' );
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorMiddleware( err, req, res, next );

      expect( res.status ).toHaveBeenCalledWith( 500 );
    } );
  } );
} );
