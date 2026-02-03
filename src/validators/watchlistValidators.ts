import { z } from 'zod';

export const addToWatchlistSchema = z.object( {
  movieId: z.uuid(),
  status: z
    .enum( ['PLANNED', 'WATCHING', 'COMPLETED', 'DROPPED'], {
      error: () => ( {
        message: 'Status must be one of: PLANNED, WATCHING, COMPLETED, DROPPED'
      } )
    } )
    .optional(),
  rating: z.coerce
    .number()
    .int( 'Rating must be an integer' )
    .min( 1, 'Rating must be between 1-10' )
    .max( 10, 'Rating must be between 1-10' )
    .optional(),
  notes: z.string().max( 1000 ).optional()
} );

export const updateWatchlistSchema = addToWatchlistSchema.omit( { movieId: true } );

// Export inferred types
export type AddToWatchlistInput = z.infer<typeof addToWatchlistSchema>;
export type UpdateWatchlistInput = z.infer<typeof updateWatchlistSchema>;
