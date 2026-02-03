import { describe, it, expect } from 'vitest';
import { registerSchema, loginSchema } from '../src/validators/authValidators.js';
import { createMovieSchema, updateMovieSchema } from '../src/validators/movieValidators.js';

describe( 'Auth Validators', () => {
  describe( 'registerSchema', () => {
    it( 'should pass with valid data', () => {
      const validData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123'
      };
      const result = registerSchema.safeParse( validData );
      expect( result.success ).toBe( true );
    } );

    it( 'should fail with short name', () => {
      const invalidData = {
        name: 'J',
        email: 'john@example.com',
        password: 'Password123'
      };
      const result = registerSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );

    it( 'should fail with invalid email', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'not-an-email',
        password: 'Password123'
      };
      const result = registerSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );

    it( 'should fail with weak password (no uppercase)', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      };
      const result = registerSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );

    it( 'should fail with weak password (no number)', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'PasswordABC'
      };
      const result = registerSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );

    it( 'should fail with short password', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Pass1'
      };
      const result = registerSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );
  } );

  describe( 'loginSchema', () => {
    it( 'should pass with valid data', () => {
      const validData = {
        email: 'john@example.com',
        password: 'anypassword'
      };
      const result = loginSchema.safeParse( validData );
      expect( result.success ).toBe( true );
    } );

    it( 'should fail with invalid email', () => {
      const invalidData = {
        email: 'not-an-email',
        password: 'anypassword'
      };
      const result = loginSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );

    it( 'should fail with empty password', () => {
      const invalidData = {
        email: 'john@example.com',
        password: ''
      };
      const result = loginSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );
  } );
} );

describe( 'Movie Validators', () => {
  describe( 'createMovieSchema', () => {
    it( 'should pass with valid data', () => {
      const validData = {
        title: 'The Matrix',
        overview: 'A computer hacker learns about the true nature of reality.',
        releaseYear: 1999,
        genre: ['Action', 'Sci-Fi'],
        runtime: 136,
        posterUrl: 'https://example.com/poster.jpg'
      };
      const result = createMovieSchema.safeParse( validData );
      expect( result.success ).toBe( true );
    } );

    it( 'should pass with minimal required data', () => {
      const validData = {
        title: 'The Matrix',
        releaseYear: 1999,
        genre: ['Action']
      };
      const result = createMovieSchema.safeParse( validData );
      expect( result.success ).toBe( true );
    } );

    it( 'should fail with empty title', () => {
      const invalidData = {
        title: '',
        releaseYear: 1999,
        genre: ['Action']
      };
      const result = createMovieSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );

    it( 'should fail with invalid release year (too old)', () => {
      const invalidData = {
        title: 'The Matrix',
        releaseYear: 1800,
        genre: ['Action']
      };
      const result = createMovieSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );

    it( 'should fail with empty genre array', () => {
      const invalidData = {
        title: 'The Matrix',
        releaseYear: 1999,
        genre: []
      };
      const result = createMovieSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );

    it( 'should fail with invalid poster URL', () => {
      const invalidData = {
        title: 'The Matrix',
        releaseYear: 1999,
        genre: ['Action'],
        posterUrl: 'not-a-url'
      };
      const result = createMovieSchema.safeParse( invalidData );
      expect( result.success ).toBe( false );
    } );

    it( 'should coerce string numbers to integers', () => {
      const data = {
        title: 'The Matrix',
        releaseYear: '1999',
        genre: ['Action'],
        runtime: '136'
      };
      const result = createMovieSchema.safeParse( data );
      expect( result.success ).toBe( true );
      if ( result.success ) {
        expect( result.data.releaseYear ).toBe( 1999 );
        expect( result.data.runtime ).toBe( 136 );
      }
    } );
  } );

  describe( 'updateMovieSchema', () => {
    it( 'should pass with partial data', () => {
      const validData = {
        title: 'The Matrix Reloaded'
      };
      const result = updateMovieSchema.safeParse( validData );
      expect( result.success ).toBe( true );
    } );

    it( 'should pass with empty object (no-op update)', () => {
      // Empty updates are valid - they result in no changes
      // The genre field has a default([]) which is applied
      const emptyData = {};
      const result = updateMovieSchema.safeParse( emptyData );
      expect( result.success ).toBe( true );
    } );
  } );
} );
