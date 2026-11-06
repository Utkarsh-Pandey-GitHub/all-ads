import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
export const database = process.env.DATABASE_URL ? new PrismaClient() : undefined;
