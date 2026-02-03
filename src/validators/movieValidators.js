import { z } from "zod";

/**
 * Create movie schema
 * Matches the Prisma Movie model fields
 */
const createMovieSchema = z.object( {
  title: z
    .string( {
      required_error: "Title is required"
    } )
    .min( 1, "Title cannot be empty" )
    .max( 255, "Title must not exceed 255 characters" )
    .trim(),

  overview: z
    .string()
    .max( 2000, "Overview must not exceed 2000 characters" )
    .trim()
    .optional()
    .nullable(),

  releaseYear: z
    .coerce
    .number( {
      required_error: "Release year is required",
      invalid_type_error: "Release year must be a number"
    } )
    .int( "Release year must be an integer" )
    .min( 1888, "Release year must be 1888 or later" ) // First film ever made
    .max( new Date().getFullYear() + 5, "Release year cannot be more than 5 years in the future" ),

  genre: z
    .array(
      z.string().min( 1, "Genre cannot be empty" ).max( 50, "Genre name too long" ),
      {
        invalid_type_error: "Genre must be an array of strings"
      }
    )
    .min( 1, "At least one genre is required" )
    .max( 10, "Cannot have more than 10 genres" )
    .default( [] ),

  runtime: z
    .coerce
    .number( {
      invalid_type_error: "Runtime must be a number"
    } )
    .int( "Runtime must be an integer" )
    .min( 1, "Runtime must be at least 1 minute" )
    .max( 1440, "Runtime cannot exceed 24 hours (1440 minutes)" )
    .optional()
    .nullable(),

  posterUrl: z
    .string()
    .url( "Poster URL must be a valid URL" )
    .max( 2048, "URL must not exceed 2048 characters" )
    .optional()
    .nullable()
} );

/**
 * Update movie schema - all fields optional
 * Uses .partial() and ensures at least one field is provided
 */
const updateMovieSchema = createMovieSchema.partial().refine(
  ( data ) => Object.keys( data ).length > 0,
  {
    message: "At least one field must be provided for update"
  }
);

export { createMovieSchema, updateMovieSchema };
