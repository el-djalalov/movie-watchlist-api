import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg( {
  connectionString: process.env.DATABASE_URL
} );

const prisma = new PrismaClient( {
  adapter,
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error']
} );

const connectDB = async (): Promise<void> => {
  try {
    await prisma.$connect();
    console.log( 'DB connected via prisma' );
  } catch ( error ) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.log( `DB connection error: ${message}` );
    process.exit( 1 );
  }
};

const disconnectDB = async (): Promise<void> => {
  await prisma.$disconnect();
};

export { prisma, connectDB, disconnectDB };
