import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import type { JwtPayload } from '../types/index.js';

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  console.log( 'auth middleware reached' );

  let token: string | undefined;

  if ( req.headers.authorization?.startsWith( 'Bearer' ) ) {
    token = req.headers.authorization.split( ' ' )[1];
  } else if ( req.cookies?.jwt ) {
    token = req.cookies.jwt as string;
  }

  if ( !token ) {
    res.status( 401 ).json( { error: 'Not authorized, no token provided' } );
    return;
  }

  try {
    const decoded = jwt.verify( token, process.env.JWT_SECRET! ) as JwtPayload;
    const user = await prisma.user.findUnique( {
      where: { id: decoded.id }
    } );

    if ( !user ) {
      res.status( 401 ).json( { error: 'User no longer exist' } );
      return;
    }

    req.user = user;
    next();
  } catch {
    res.status( 401 ).json( { error: 'Not authorized, token failed' } );
  }
};
