import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

try {
	const schema = await fs.readFile(new URL('./schema.sql', import.meta.url), 'utf8');
	await pool.query(schema);
	console.log('GlobeTrotter AI tables are ready.');
} catch (error) {
	if (error.code === '28P01') console.error('PostgreSQL authentication failed. Update DATABASE_URL in AI_chatbot/server/.env with the correct password.');
	else if (error.code === '3D000') console.error('Database does not exist. Create the database named in DATABASE_URL, then run npm run migrate again.');
	else console.error(`Migration failed: ${error.message}`);
	process.exitCode = 1;
} finally {
	await pool.end();
}
