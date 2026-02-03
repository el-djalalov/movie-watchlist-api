import { z } from 'zod';

/**
 * Create movie schema
 * Matches the Prisma Movie model fields
 */
export const createMovieSchema = z.object( {
  title: z
    .string( { error: 'Title is required' } )
    .min( 1, 'Title cannot be empty' )
    .max( 255, 'Title must not exceed 255 characters' )
    .trim(),

  overview: z
    .string()
    .max( 2000, 'Overview must not exceed 2000 characters' )
    .trim()
    .optional()
    .nullable(),

  releaseYear: z.coerce
    .number( { error: 'Release year must be a valid number' } )
    .int( 'Release year must be an integer' )
    .min( 1888, 'Release year must be 1888 or later' )
    .max( new Date().getFullYear() + 5, 'Release year cannot be more than 5 years in the future' ),

  genre: z
    .array( z.string().min( 1, 'Genre cannot be empty' ).max( 50, 'Genre name too long' ), {
      error: 'Genre must be an array of strings'
    } )
    .min( 1, 'At least one genre is required' )
    .max( 10, 'Cannot have more than 10 genres' )
    .default( [] ),

  runtime: z.coerce
    .number( { error: 'Runtime must be a number' } )
    .int( 'Runtime must be an integer' )
    .min( 1, 'Runtime must be at least 1 minute' )
    .max( 1440, 'Runtime cannot exceed 24 hours (1440 minutes)' )
    .optional()
    .nullable(),

  posterUrl: z
    .string()
    .url( 'Poster URL must be a valid URL' )
    .max( 2048, 'URL must not exceed 2048 characters' )
    .optional()
    .nullable()
} );

/**
 * Update movie schema - all fields optional
 */
export const updateMovieSchema = createMovieSchema.partial().refine(
  ( data ) => Object.keys( data ).length > 0,
  {
    message: 'At least one field must be provided for update'
  }
);

// Export inferred types
export type CreateMovieInput = z.infer<typeof createMovieSchema>;
export type UpdateMovieInput = z.infer<typeof updateMovieSchema>;
