import { Pool } from 'pg';

if (!process.env.DATABASE_URL) {
  throw new Error('A variável de ambiente DATABASE_URL não foi definida.');
}

// Configura o pool de conexões reutilizável
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // O Supabase exige SSL ativado em ambientes produtivos (nuvem)
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 10, // Máximo de conexões simultâneas
  idleTimeoutMillis: 30000
});