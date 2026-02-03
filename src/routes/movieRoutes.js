import express from 'express';
import { prisma } from '../config/prisma.js';
// Middleware & Validators
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateReq } from '../middleware/validateReq.js';
import { createMovieSchema, updateMovieSchema } from '../validators/movieValidators.js';
import { AppError } from '../middleware/errorMiddleware.js';

const router = express.Router();

/**
 * @swagger
 * /movies:
 *   get:
 *     summary: Get all movies with pagination
 *     tags: [Movies]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: genre
 *         schema:
 *           type: string
 *         description: Filter by genre
 *     responses:
 *       200:
 *         description: List of movies with pagination metadata
 */
router.get( '/', async ( req, res ) => {
  const page = Math.max( 1, parseInt( req.query.page ) || 1 );
  const limit = Math.min( 100, Math.max( 1, parseInt( req.query.limit ) || 10 ) );
  const skip = ( page - 1 ) * limit;
  const genre = req.query.genre;

  // Build filter
  const where = genre ? { genre: { has: genre } } : {};

  // Get total count and movies in parallel
  const [total, movies] = await Promise.all( [
    prisma.movie.count( { where } ),
    prisma.movie.findMany( {
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    } )
  ] );

  const totalPages = Math.ceil( total / limit );

  res.json( {
    status: 'success',
    data: { movies },
    meta: {
      page,
      limit,
      total,
      totalPages
    }
  } );
} );

/**
 * @swagger
 * /movies/{id}:
 *   get:
 *     summary: Get a movie by ID
 *     tags: [Movies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Movie ID
 *     responses:
 *       200:
 *         description: Movie details
 *       404:
 *         description: Movie not found
 */
router.get( '/:id', async ( req, res ) => {
  const { id } = req.params;
  const movie = await prisma.movie.findUnique( {
    where: { id }
  } );

  if ( !movie ) {
    throw new AppError( 'Movie not found', 404 );
  }
  res.json( { status: 'success', data: { movie } } );
} );

/**
 * @swagger
 * /movies:
 *   post:
 *     summary: Create a new movie
 *     tags: [Movies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - releaseYear
 *               - genre
 *             properties:
 *               title:
 *                 type: string
 *               overview:
 *                 type: string
 *               releaseYear:
 *                 type: integer
 *               genre:
 *                 type: array
 *                 items:
 *                   type: string
 *               runtime:
 *                 type: integer
 *               posterUrl:
 *                 type: string
 *     responses:
 *       201:
 *         description: Movie created successfully
 *       401:
 *         description: Unauthorized
 */
router.post( '/', authMiddleware, validateReq( createMovieSchema ), async ( req, res ) => {
  const { title, overview, releaseYear, genre, runtime, posterUrl } = req.body;
  const movie = await prisma.movie.create( {
    data: {
      title,
      overview,
      releaseYear,
      genre,
      runtime,
      posterUrl,
      createdBy: req.user.id
    }
  } );
  res.status( 201 ).json( { status: 'success', data: { movie } } );
} );

/**
 * @swagger
 * /movies/{id}:
 *   put:
 *     summary: Update a movie
 *     tags: [Movies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               overview:
 *                 type: string
 *               releaseYear:
 *                 type: integer
 *               genre:
 *                 type: array
 *                 items:
 *                   type: string
 *               runtime:
 *                 type: integer
 *               posterUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Movie updated successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Movie not found
 */
router.put( '/:id', authMiddleware, validateReq( updateMovieSchema ), async ( req, res ) => {
  const { id } = req.params;

  const movie = await prisma.movie.findUnique( {
    where: { id }
  } );

  if ( !movie ) {
    throw new AppError( 'Movie not found', 404 );
  }

  if ( movie.createdBy !== req.user.id ) {
    throw new AppError( 'Not authorized to update this movie', 403 );
  }

  const updatedMovie = await prisma.movie.update( {
    where: { id },
    data: req.body
  } );

  res.json( { status: 'success', data: { movie: updatedMovie } } );
} );

/**
 * @swagger
 * /movies/{id}:
 *   delete:
 *     summary: Delete a movie
 *     tags: [Movies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Movie deleted successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Movie not found
 */
router.delete( '/:id', authMiddleware, async ( req, res ) => {
  const { id } = req.params;

  const movie = await prisma.movie.findUnique( {
    where: { id }
  } );

  if ( !movie ) {
    throw new AppError( 'Movie not found', 404 );
  }

  if ( movie.createdBy !== req.user.id ) {
    throw new AppError( 'Not authorized to delete this movie', 403 );
  }

  await prisma.movie.delete( {
    where: { id }
  } );

  res.json( { status: 'success', message: 'Movie deleted successfully' } );
} );

export default router;
