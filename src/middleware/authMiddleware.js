import jwt from 'jsonwebtoken';

import { prisma } from "../config/prisma.js";

// Read the token from the req
// Verify the token
// If valid, allow to proceed
// If not, return 401 unauthorized
export const authMiddleware = async (req, res, next) => {
  console.log( "auth middleware reached" );
  
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if(req.cookies?.jwt) {
    token = req.cookies.jwt;
  }
  if ( !token ) {
    return  res.status(401).json( { error: "Not authorized, no token provided" } );
  } 

  try {
    // Verify token and extract user id
    const decoded = jwt.verify( token, process.env.JWT_SECRET );
    const user = await prisma.user.findUnique( {
      where: { id: decoded.id }
    } )
    
    if ( !user ) {
      return  res.status(401).json( { error: "User no longer exist" } );
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json( { error: "Not authorized, token failed" } );
  }
};

