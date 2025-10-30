import 'reflect-metadata';
import * as path from 'path';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const isProd = process.env.NODE_ENV === 'production';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USERNAME || 'user_postgres',
  password: process.env.DATABASE_PASSWORD || 'user123',
  database: process.env.DATABASE_NAME || 'interview_transcription',
  ssl: isProd ? { rejectUnauthorized: false } : false,
  entities: [
    isProd
      ? path.join(__dirname, 'dist/src/domain/entities/*.js')
      : path.join(__dirname, 'src/domain/entities/*.ts'),
  ],
  migrations: [
    isProd
      ? path.join(__dirname, 'dist/src/migrations/*.js')
      : path.join(__dirname, 'src/migrations/*.ts'),
  ],
  logging: !isProd,
});
