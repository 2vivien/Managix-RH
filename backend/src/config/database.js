const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../../database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Erreur de connexion SQLite :', err.message);
        process.exit(1);
    } else {
        console.log('Connexion à SQLite réussie. Base de données :', dbPath);
    }
});

// Activer les clés étrangères
db.run('PRAGMA foreign_keys = ON;');

// Initialiser les tables
const initDb = () => {
    return new Promise((resolve, reject) => {
        const schema = `
            CREATE TABLE IF NOT EXISTS departments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE
            );

            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                phone TEXT,
                position TEXT,
                seniority TEXT,
                avatar_url TEXT,
                is_active INTEGER DEFAULT 1,
                role TEXT CHECK(role IN ('admin', 'employee')) NOT NULL,
                department_id INTEGER,
                password_hash TEXT NOT NULL,
                is_first_login INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(department_id) REFERENCES departments(id)
            );

            CREATE TABLE IF NOT EXISTS pending_registrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                phone TEXT,
                position TEXT,
                seniority TEXT,
                password_hash TEXT,
                status TEXT CHECK(status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
                decided_by INTEGER,
                decided_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(decided_by) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS otps (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                code TEXT NOT NULL,
                expires_at DATETIME NOT NULL,
                used INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS otp_codes (
                email TEXT PRIMARY KEY,
                code TEXT NOT NULL,
                expires_at DATETIME NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS leaves (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                start_date DATE NOT NULL,
                end_date DATE NOT NULL,
                reason TEXT,
                status TEXT CHECK(status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
                decided_by INTEGER,
                decided_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id),
                FOREIGN KEY(decided_by) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS attendance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                date DATE NOT NULL,
                arrival_time DATETIME,
                break_start_time DATETIME,
                break_end_time DATETIME,
                departure_time DATETIME,
                work_hours REAL,
                FOREIGN KEY(user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                type TEXT,
                message TEXT NOT NULL,
                is_read INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                action TEXT NOT NULL,
                target TEXT,
                details TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id)
            );
        `;

        db.exec(schema, (err) => {
            if (err) {
                console.error('Erreur lors de la création des tables :', err.message);
                reject(err);
            } else {
                console.log('Tables SQLite initialisées.');
                
                // Insérer des départements par défaut si la table est vide
                db.all('SELECT COUNT(*) as count FROM departments', (err, rows) => {
                    if (!err && rows[0].count === 0) {
                        const insertDeps = `
                            INSERT INTO departments (name) VALUES 
                            ('Ressources Humaines'),
                            ('Développement'),
                            ('Marketing'),
                            ('Design'),
                            ('Finance');
                        `;
                        db.exec(insertDeps, (err) => {
                            if (err) console.error('Erreur insertion départements par défaut :', err.message);
                            else console.log('Départements par défaut créés.');
                        });
                    }
                });
                
                resolve();
            }
        });
    });
};

// Initialiser immédiatement
initDb().catch(err => {
    console.error('Initialisation de la base de données échouée.', err);
    process.exit(1);
});

// Wrapper pour imiter mysql2/promise
const query = (sql, params = []) => {
    // Adapter les fonctions spécifiques MySQL à SQLite
    let adaptedSql = sql
        .replace(/CURDATE\(\)/gi, "date('now', 'localtime')")
        .replace(/NOW\(\)/gi, "datetime('now', 'localtime')")
        .replace(/DATEDIFF\(([^,]+),\s*([^)]+)\)/gi, "(julianday($1) - julianday($2))");

    return new Promise((resolve, reject) => {
        const isSelect = /^\s*select\b|^\s*show\b|^\s*describe\b/i.test(adaptedSql);
        
        if (isSelect) {
            db.all(adaptedSql, params, (err, rows) => {
                if (err) {
                    console.error('Erreur SQL (SELECT) :', adaptedSql, params, err.message);
                    reject(err);
                } else {
                    resolve([rows, null]);
                }
            });
        } else {
            db.run(adaptedSql, params, function(err) {
                if (err) {
                    console.error('Erreur SQL (RUN) :', adaptedSql, params, err.message);
                    reject(err);
                } else {
                    resolve([{ insertId: this.lastID, affectedRows: this.changes }, null]);
                }
            });
        }
    });
};

module.exports = {
    query,
    dbInstance: db // au besoin
};