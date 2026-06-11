'use strict';

const fs = require('fs');
const path = require('path');

// Minimal .env loader so the project has zero extra runtime dependencies.
// Lines look like KEY=VALUE; blank lines and lines starting with # are ignored.
function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;

  const contents = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of contents.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eq = line.indexOf('=');
    if (eq === -1) continue;

    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();

    // Strip surrounding quotes if present.
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    // Existing environment variables take precedence over the .env file.
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const config = {
  port: Number(process.env.PORT) || 3000,
  dbPath: process.env.DB_PATH || path.join('data', 'products.db'),
};

module.exports = config;
