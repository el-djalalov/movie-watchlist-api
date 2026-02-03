import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { ZodSchema } from 'zod';

interface FormattedError {
  _errors?: string[];
}

export const validateReq = ( schema: ZodSchema ): RequestHandler => {
  return ( req: Request, res: Response, next: NextFunction ): void => {
    const result = schema.safeParse( req.body );

    if ( !result.success ) {
      const formatted = result.error.format() as Record<string, FormattedError>;
      const flatErrors = Object.values( formatted )
        .flat()
        .filter( Boolean )
        .map( ( err ) => err._errors )
        .flat()
        .filter( ( e ): e is string => typeof e === 'string' );

      res.status( 400 ).json( { message: flatErrors.join( ', ' ) } );
      return;
    }
    next();
  };
};
