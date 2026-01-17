const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
  constructor() {
    this.db = null;
  }

  async initialize() {
    return new Promise((resolve, reject) => {
      const dbPath = path.join(__dirname, 'finance.db');
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err.message);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          this.createTables()
            .then(() => resolve())
            .catch(reject);
        }
      });
    });
  }

  async createTables() {
    const tables = [
      // Users table
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        firebase_uid TEXT UNIQUE,
        phone_number TEXT,
        monthly_salary REAL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Categories table
      `CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        allocated_amount REAL NOT NULL DEFAULT 0,
        current_balance REAL NOT NULL DEFAULT 0,
        color TEXT DEFAULT '#3B82F6',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      )`,

      // Transactions table
      `CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        category_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        description TEXT,
        upi_id TEXT,
        payee_name TEXT,
        transaction_type TEXT DEFAULT 'expense',
        status TEXT DEFAULT 'completed',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE
      )`,

      // Budget resets table (for monthly tracking)
      `CREATE TABLE IF NOT EXISTS budget_resets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        reset_date DATE NOT NULL,
        total_salary REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      )`,

      // Savings goals table
      `CREATE TABLE IF NOT EXISTS savings_goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        target_amount REAL NOT NULL,
        current_amount REAL DEFAULT 0,
        target_date DATE,
        description TEXT,
        linked_category_id INTEGER,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (linked_category_id) REFERENCES categories (id) ON DELETE SET NULL
      )`,

      // User onboarding table
      `CREATE TABLE IF NOT EXISTS user_onboarding (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        monthly_income REAL,
        main_goal TEXT,
        fixed_expenses REAL DEFAULT 0,
        wants_template BOOLEAN DEFAULT FALSE,
        template_type TEXT DEFAULT '50-30-20',
        completed_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      )`
    ];

    for (const table of tables) {
      await this.runQuery(table);
    }

    // Create indexes for better performance
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)',
      'CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_transactions_category_id ON transactions(category_id)',
      'CREATE INDEX IF NOT EXISTS idx_budget_resets_user_id ON budget_resets(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_savings_goals_user_id ON savings_goals(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_user_onboarding_user_id ON user_onboarding(user_id)'
    ];

    for (const index of indexes) {
      await this.runQuery(index);
    }

    console.log('Database tables created successfully');
  }

  runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          console.error('❌ Database run query error:', {
            error: err.message,
            code: err.code,
            sql: sql.substring(0, 100) + '...',
            params: params
          });
          
          // Create enhanced error with context
          const enhancedError = new Error(`Database operation failed: ${err.message}`);
          enhancedError.code = err.code;
          enhancedError.originalError = err;
          enhancedError.sql = sql;
          enhancedError.params = params;
          
          reject(enhancedError);
        } else {
          console.log('✅ Database run query successful:', {
            sql: sql.substring(0, 50) + '...',
            lastID: this.lastID,
            changes: this.changes
          });
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }

  getQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          console.error('❌ Database get query error:', {
            error: err.message,
            code: err.code,
            sql: sql.substring(0, 100) + '...',
            params: params
          });
          
          // Create enhanced error with context
          const enhancedError = new Error(`Database query failed: ${err.message}`);
          enhancedError.code = err.code;
          enhancedError.originalError = err;
          enhancedError.sql = sql;
          enhancedError.params = params;
          
          reject(enhancedError);
        } else {
          console.log('✅ Database get query successful:', {
            sql: sql.substring(0, 50) + '...',
            hasResult: !!row
          });
          resolve(row);
        }
      });
    });
  }

  allQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          console.error('❌ Database all query error:', {
            error: err.message,
            code: err.code,
            sql: sql.substring(0, 100) + '...',
            params: params
          });
          
          // Create enhanced error with context
          const enhancedError = new Error(`Database query failed: ${err.message}`);
          enhancedError.code = err.code;
          enhancedError.originalError = err;
          enhancedError.sql = sql;
          enhancedError.params = params;
          
          reject(enhancedError);
        } else {
          console.log('✅ Database all query successful:', {
            sql: sql.substring(0, 50) + '...',
            rowCount: rows ? rows.length : 0
          });
          resolve(rows);
        }
      });
    });
  }

  close() {
    return new Promise((resolve) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            console.error('Error closing database:', err.message);
          } else {
            console.log('Database connection closed');
          }
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

module.exports = new Database();