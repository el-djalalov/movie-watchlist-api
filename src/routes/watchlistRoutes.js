import express from 'express';

// Controllers
import { addToWatchlist, removeFromWatchlist, updateWatchlist } from '../controllers/watchlistController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateReq } from '../middleware/validateReq.js';
import { addToWatchlistSchema, updateWatchlistSchema } from '../validators/watchlistValidators.js';


const router = express.Router();
router.use( authMiddleware )

router.post( "/", validateReq(addToWatchlistSchema), addToWatchlist );

// {{baseURL}}/watchlist/:id
router.delete( "/:id", removeFromWatchlist )

// {{baseURL}}/watchlist/:id
router.put( "/:id", validateReq(updateWatchlistSchema), updateWatchlist )

export default router