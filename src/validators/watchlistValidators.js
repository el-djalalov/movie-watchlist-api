import { z } from "zod";

const addToWatchlistSchema = z.object( {
  movieId: z.uuid(),
  status: z.enum( [ 'PLANNED', 'WATCHING', 'COMPLETED', 'DROPPED' ], {
    error: () => ({
      message: "Status must be one of: PLANNED, WATCHING, COMPLETED, DROPPED"
    })
  } ).optional(),
  rating: z.coerce.number().int("Rating must be an integer").min(1, "Rating must be between 1-10").max(10,  "Rating must be between 1-10").optional(),
  notes: z.string().max(1000).optional()
} );

const updateWatchlistSchema = addToWatchlistSchema.omit( { movieId: true } );

export { addToWatchlistSchema, updateWatchlistSchema };