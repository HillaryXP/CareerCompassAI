import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define path to your database file
const dbPath = path.resolve(__dirname, '../database.sqlite');

// Connect to the database using verbose mode for better debugging
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Database connection failed:', err.message);
    } else {
        console.log('📦 Connected to the SQLite database.');
    }
});

// Use serialize to ensure synchronous-like execution
db.serialize();

// Helper to run synchronous-style queries
function runSync(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) reject(err);
            else resolve({ changes: this.changes, lastID: this.lastID });
        });
    });
}

function getSync(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

function allSync(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// Wrapper that provides the prepare() method like better-sqlite3
class PreparedStatement {
    constructor(sql) {
        this.sql = sql;
    }

    run(...params) {
        return runSync(this.sql, params);
    }

    get(...params) {
        return getSync(this.sql, params);
    }

    all(...params) {
        return allSync(this.sql, params);
    }
}

// Create async wrapper that the routes can use
// The routes use await, so we make all methods async
const dbWrapper = {
    prepare(sql) {
        return {
            run: async (...params) => {
                return runSync(sql, params);
            },
            get: async (...params) => {
                return getSync(sql, params);
            },
            all: async (...params) => {
                return allSync(sql, params);
            }
        };
    },

    // For transactions
    transaction(fn) {
        return async function(...args) {
            await runSync('BEGIN TRANSACTION');
            try {
                const result = await fn(...args);
                await runSync('COMMIT');
                return result;
            } catch (err) {
                await runSync('ROLLBACK');
                throw err;
            }
        };
    },

    // Direct exec for initialization
    exec(sql) {
        return new Promise((resolve, reject) => {
            db.exec(sql, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }
};

let initializationPromise = null;

export function initializeDb() {
  if (!initializationPromise) {
    initializationPromise = dbWrapper.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT UNIQUE NOT NULL,
        interests TEXT DEFAULT '[]',
        skills TEXT DEFAULT '[]',
        riasec TEXT DEFAULT '{}',
        preferred_industries TEXT DEFAULT '[]',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS careers (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        summary TEXT,
        description TEXT,
        required_skills TEXT,
        nice_to_have_skills TEXT,
        riasec TEXT,
        education_requirement TEXT,
        salary_min INTEGER,
        salary_max INTEGER,
        growth_outlook TEXT,
        demand_score INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS saved_careers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        career_id TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (career_id) REFERENCES careers(id) ON DELETE CASCADE,
        UNIQUE(user_id, career_id)
      );

      CREATE TABLE IF NOT EXISTS recommendations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        career_id TEXT NOT NULL,
        score REAL,
        reasoning TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (career_id) REFERENCES careers(id) ON DELETE CASCADE
      );
    `).then(() => {
      console.log('✅ Database tables initialized.');
    }).catch(err => {
      console.error('❌ Failed to initialize tables:', err.message);
      throw err;
    });
  }

  return initializationPromise;
}

export default dbWrapper;
