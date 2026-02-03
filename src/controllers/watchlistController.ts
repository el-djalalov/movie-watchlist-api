import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import type { AddToWatchlistInput, UpdateWatchlistInput } from '../validators/watchlistValidators.js';
import type { WatchlistStatus } from '../generated/prisma/client.js';

export const addToWatchlist = async (
  req: Request<object, object, AddToWatchlistInput>,
  res: Response
): Promise<void> => {
  const { movieId, status, rating, notes } = req.body;

  const movie = await prisma.movie.findUnique( {
    where: { id: movieId }
  } );

  if ( !movie ) {
    res.status( 404 ).json( { error: 'Movie not found' } );
    return;
  }

  const existingInWatchList = await prisma.watchListItems.findUnique( {
    where: {
      userId_movieId: {
        userId: req.user!.id,
        movieId
      }
    }
  } );

  if ( existingInWatchList ) {
    res.status( 400 ).json( { error: 'Movie already in watchlist' } );
    return;
  }

  const watchlistItem = await prisma.watchListItems.create( {
    data: {
      userId: req.user!.id,
      movieId,
      status: ( status as WatchlistStatus ) || 'PLANNED',
      rating,
      notes
    }
  } );

  res.status( 201 ).json( {
    status: 'success',
    data: {
      watchlistItem
    }
  } );
};

export const removeFromWatchlist = async (
  req: Request<{ id: string }>,
  res: Response
): Promise<void> => {
  const watchlistItem = await prisma.watchListItems.findUnique( {
    where: {
      id: req.params.id
    }
  } );

  if ( !watchlistItem ) {
    res.status( 404 ).json( { error: 'Watchlist item not found' } );
    return;
  }

  if ( watchlistItem.userId !== req.user!.id ) {
    res.status( 403 ).json( { error: 'Not authorized to delete this item' } );
    return;
  }

  await prisma.watchListItems.delete( {
    where: {
      id: req.params.id
    }
  } );

  res.status( 200 ).json( {
    status: 'success',
    message: 'Watchlist item removed'
  } );
};

export const updateWatchlist = async (
  req: Request<{ id: string }, object, UpdateWatchlistInput>,
  res: Response
): Promise<void> => {
  const { status, rating, notes } = req.body;

  const watchlistItem = await prisma.watchListItems.findUnique( {
    where: {
      id: req.params.id
    }
  } );

  if ( !watchlistItem ) {
    res.status( 404 ).json( { error: 'Watchlist item not found' } );
    return;
  }

  if ( watchlistItem.userId !== req.user!.id ) {
    res.status( 403 ).json( { error: 'Not authorized to update this item' } );
    return;
  }

  const updateData: Partial<{ status: WatchlistStatus; rating: number; notes: string }> = {};

  if ( status ) updateData.status = status as WatchlistStatus;
  if ( rating ) updateData.rating = rating;
  if ( notes ) updateData.notes = notes;

  await prisma.watchListItems.update( {
    where: {
      id: req.params.id
    },
    data: updateData
  } );

  res.status( 200 ).json( {
    status: 'success',
    message: 'Watchlist item updated'
  } );
};
