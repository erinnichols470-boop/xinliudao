import { createClient } from '@libsql/client';
import { readFileSync } from 'fs';

const client = createClient({
  url: process.env.DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const sql = readFileSync('./prisma/migrations/20260426004656_init/migration.sql', 'utf-8');

const statements = sql
  .replace(/^--[^\n]*/gm, '')
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0);

for (const stmt of statements) {
  try {
    await client.execute(stmt + ';');
    console.log('✓', stmt.slice(0, 60));
  } catch (e) {
    if (e.message?.includes('already exists')) {
      console.log('skip (already exists):', stmt.slice(0, 40));
    } else {
      console.error('✗', e.message, '\n  SQL:', stmt.slice(0, 60));
    }
  }
}

console.log('\nDone!');
