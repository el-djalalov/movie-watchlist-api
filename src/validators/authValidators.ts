import { z } from 'zod';

/**
 * Register schema for user registration
 * Validates: name, email, password with strength requirements
 */
export const registerSchema = z.object( {
  name: z
    .string( { error: 'Name is required' } )
    .min( 2, 'Name must be at least 2 characters' )
    .max( 100, 'Name must not exceed 100 characters' )
    .trim(),

  email: z.email( {
    message: 'Please provide a valid email address'
  } ),

  password: z
    .string( { error: 'Password is required' } )
    .min( 8, 'Password must be at least 8 characters' )
    .max( 128, 'Password must not exceed 128 characters' )
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    )
} );

/**
 * Login schema for user authentication
 * Validates: email, password (presence only, not strength)
 */
export const loginSchema = z.object( {
  email: z.email( {
    message: 'Please provide a valid email address'
  } ),

  password: z
    .string( { error: 'Password is required' } )
    .min( 1, 'Password is required' )
} );

// Export inferred types
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
