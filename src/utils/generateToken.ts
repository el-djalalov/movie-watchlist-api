import jwt from 'jsonwebtoken';
import type { Response } from 'express';
import type { JwtPayload } from '../types/index.js';

export const generateToken = ( userId: string, res: Response ): string => {
  const payload: JwtPayload = {
    id: userId
  };

  // JWT_EXPIRES_IN should be a number (hours) for cookie calculation
  const expiresInHours = parseInt( process.env.JWT_EXPIRES_IN || '24' );

  const token = jwt.sign( payload, process.env.JWT_SECRET!, {
    expiresIn: `${expiresInHours}h`
  } );

  res.cookie( 'jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: expiresInHours * 60 * 60 * 1000
  } );

  return token;
};
