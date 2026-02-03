import type { User } from '../generated/prisma/client.js';

// Augment Express Request with user property
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

// API Response types
export interface ApiResponse<T = unknown> {
  status: 'success' | 'fail' | 'error';
  data?: T;
  message?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// JWT Payload
export interface JwtPayload {
  id: string;
  iat?: number;
  exp?: number;
}

// Environment variables type
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      PORT?: string;
      NODE_ENV?: 'development' | 'production' | 'test';
      DATABASE_URL: string;
      JWT_SECRET: string;
      JWT_EXPIRES_IN: string;
      CORS_ORIGIN?: string;
      LOG_LEVEL?: string;
    }
  }
}

export {};
