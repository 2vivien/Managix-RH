require('dotenv').config();
const express = require('express');
const cors    = require('cors');

require('./src/config/database');
require('./src/config/mailer');

const authRoutes         = require('./src/routes/auth.routes');
const registrationRoutes = require('./src/routes/registration.routes');
const employeeRoutes     = require('./src/routes/employee.routes');
const attendanceRoutes   = require('./src/routes/attendance.routes');
const leaveRoutes        = require('./src/routes/leave.routes');
const notificationRoutes = require('./src/routes/notification.routes');
const reportRoutes       = require('./src/routes/report.routes');
const profileRoutes      = require('./src/routes/profile.routes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── CORS ──────────────────────────────────────────────────────
const corsOptions = {
    origin        : (origin, callback) => {
        // En développement, autoriser toutes les variantes de localhost et les requêtes sans origine (comme curl/Postman)
        if (!origin || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
            callback(null, true);
        } else {
            const allowed = process.env.FRONTEND_URL || 'http://localhost:5173';
            if (origin === allowed) {
                callback(null, true);
            } else {
                callback(new Error(`Origine ${origin} non autorisée par CORS`));
            }
        }
    },
    methods       : ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-skip-logout'],
    credentials   : true,
    optionsSuccessStatus: 200
};

app.use(cors(corsOptions)); // ✅ gère aussi les preflight automatiquement

// ── Logging Middleware ────────────────────────────────────────
app.use((req, res, next) => {
    console.log(`\n\x1b[36m[REQUÊTE] ${new Date().toLocaleTimeString()} - ${req.method} ${req.url}\x1b[0m`);
    if (req.method !== 'GET' && req.body && Object.keys(req.body).length > 0) {
        const safeBody = { ...req.body };
        if (safeBody.password) safeBody.password = '******';
        if (safeBody.currentPassword) safeBody.currentPassword = '******';
        if (safeBody.newPassword) safeBody.newPassword = '******';
        console.log(`  Données reçues :`, safeBody);
    }
    next();
});

// ── Body parsers ──────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/employees',     employeeRoutes);
app.use('/api/attendance',    attendanceRoutes);
app.use('/api/leaves',        leaveRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports',       reportRoutes);
app.use('/api/profile',       profileRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({ message: 'Managix RH API is running.' });
});

// ── 404 ───────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ message: 'Route non trouvée.' });
});

// ── Erreur globale ────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error(`\n\x1b[31m[ERREUR SERVEUR] ${new Date().toLocaleTimeString()} - ${req.method} ${req.url}\x1b[0m`);
    console.error(`Message: ${err.message}`);
    console.error(err.stack);
    res.status(500).json({ message: 'Erreur interne du serveur.', error: err.message });
});

// ── Démarrage ─────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});