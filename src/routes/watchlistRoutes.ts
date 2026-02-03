import express, { type Router } from 'express';
import {
  addToWatchlist,
  removeFromWatchlist,
  updateWatchlist
} from '../controllers/watchlistController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateReq } from '../middleware/validateReq.js';
import { addToWatchlistSchema, updateWatchlistSchema } from '../validators/watchlistValidators.js';

const router: Router = express.Router();

// All watchlist routes require authentication
router.use( authMiddleware );

router.post( '/', validateReq( addToWatchlistSchema ), addToWatchlist );
router.delete( '/:id', removeFromWatchlist );
router.put( '/:id', validateReq( updateWatchlistSchema ), updateWatchlist );

export default router;
