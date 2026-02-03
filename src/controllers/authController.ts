import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/generateToken.js';
import type { RegisterInput, LoginInput } from '../validators/authValidators.js';

export const register = async (
  req: Request<object, object, RegisterInput>,
  res: Response
): Promise<void> => {
  const { name, email, password } = req.body;

  const userExists = await prisma.user.findUnique( {
    where: { email }
  } );

  if ( userExists ) {
    res.status( 400 ).json( { error: 'User already exists with this email' } );
    return;
  }

  const salt = await bcrypt.genSalt( 10 );
  const hashedPassword = await bcrypt.hash( password, salt );

  const user = await prisma.user.create( {
    data: {
      name,
      email,
      password: hashedPassword
    }
  } );

  const token = generateToken( user.id, res );

  res.status( 201 ).json( {
    status: 'success',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    }
  } );
};

export const login = async (
  req: Request<object, object, LoginInput>,
  res: Response
): Promise<void> => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique( {
    where: { email }
  } );

  if ( !user ) {
    res.status( 401 ).json( { error: 'Invalid email or password' } );
    return;
  }

  const isPasswordValid = await bcrypt.compare( password, user.password );
  if ( !isPasswordValid ) {
    res.status( 401 ).json( { error: 'Invalid email or password' } );
    return;
  }

  const token = generateToken( user.id, res );

  res.status( 200 ).json( {
    status: 'success',
    data: {
      user: {
        id: user.id,
        email: user.email
      },
      token
    }
  } );
};

export const logout = ( _req: Request, res: Response ): void => {
  res.cookie( 'jwt', '', {
    expires: new Date( 0 ),
    httpOnly: true
  } );

  res.status( 200 ).json( {
    status: 'success',
    message: 'User logged out successfully'
  } );
};
