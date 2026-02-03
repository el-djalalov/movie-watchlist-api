import { describe, it, expect, vi } from 'vitest';
import { AppError, errorMiddleware, notFoundHandler } from '../src/middleware/errorMiddleware.js';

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
      const req = { originalUrl: '/test/path' };
      const res = {};
      const next = vi.fn();

      notFoundHandler( req, res, next );

      expect( next ).toHaveBeenCalledOnce();
      const error = next.mock.calls[0][0];
      expect( error ).toBeInstanceOf( AppError );
      expect( error.statusCode ).toBe( 404 );
      expect( error.message ).toContain( '/test/path' );
    } );
  } );

  describe( 'errorMiddleware', () => {
    it( 'should send error response in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const err = new AppError( 'Test error', 400 );
      const req = {};
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn()
      };
      const next = vi.fn();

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
      const req = {};
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn()
      };
      const next = vi.fn();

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
      const req = {};
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn()
      };
      const next = vi.fn();

      // Spy on console.error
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
      const req = {};
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn()
      };
      const next = vi.fn();

      errorMiddleware( err, req, res, next );

      expect( res.status ).toHaveBeenCalledWith( 500 );
    } );
  } );
} );
