import { prisma } from "../config/prisma.js";


export const addToWatchlist = async (req, res) => {
  const { movieId, status, rating, notes } = req.body;
  

  // Check if movie exists
  const movie = await prisma.movie.findUnique( {
    where: {id: movieId}
  } )
  
  if ( !movie ) {
    return res.status( 404 ).json( { error: "Movie not found" } );
  }

  // Chcek if movie is already in watchlist
  const existingInWatchList = await prisma.watchListItems.findUnique( {
    where: {
      userId_movieId: {
        userId: req.user.id,
        movieId: movieId
      }
    }
  } )

  if ( existingInWatchList ) {
    return res.status( 400).json( { error: "Movie already in watchlist" } );
  }

  const watchlistItem = await prisma.watchListItems.create( {
    data: {
             userId: req.user.id,
      movieId,
      status: status || 'PLANNED',
      rating,
      notes
    }
  } );

  res.status( 201 ).json( {
    status: 'success',
    data: {
      watchlistItem
    }
  })
};

export const removeFromWatchlist = async ( req, res ) => { 
  // Find watchlist item by id and verify ownership
  const watchlistItem = await prisma.watchListItems.findUnique( {
    where: {
      id: req.params.id
    }
  } )
  
  if ( !watchlistItem ) {
    return res.status(404).json({error: "Watchlist item not found"});
  }

  // Ensure only owner can delete
  if ( watchlistItem.userId !== req.user.id ) {
    return res.status(403).json({ error: "Not authorized to delete this item" });
  }

  await prisma.watchListItems.delete( {
    where: {
      id: req.params.id
    }
  } )
  
  res.status( 200 ).json( {
    status: 'Success',
    message: "Watchlist item removed"
  })
};

export const updateWatchlist = async ( req, res ) => { 
  // Find watchlist item by id and verify ownership
  const { status, rating, notes } = req.body;

   // Find watchlist item by id and verify ownership
  const watchlistItem = await prisma.watchListItems.findUnique( {
    where: {
      id: req.params.id
    }
  } )
  
  if ( !watchlistItem ) {
    return res.status(404).json({error: "Watchlist item not found"});
  }

  // Ensure only owner can update
  if ( watchlistItem.userId !== req.user.id ) {
    return res.status(403).json({ error: "Not authorized to delete this item" });
  }

  const updateData = {}

  if ( status ) updateData.status = status;
  if ( rating ) updateData.rating = rating;
  if ( notes ) updateData.notes = notes;

  await prisma.watchListItems.update( {
    where: {
      id: req.params.id
  }, 
    data: updateData
  })
  
  res.status( 200 ).json( {
    status: 'Success',
    message: "Watchlist item updated"
  })
};
