const db              = require('../config/database');
const jwt             = require('jsonwebtoken');
const { createOTP, verifyOTP } = require('../services/otp.service');
const { sendOTPEmail }         = require('../services/mailer.service');
const { verifyPassword, hashPassword } = require('../services/password.service');

// ── Générer le JWT ───────────────────────────────────────────
const generateToken = (user) => {
    return jwt.sign(
        {
            id           : user.id,
            role         : user.role,
            isFirstLogin : user.is_first_login === 1
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Étape 1 : demande d'OTP
// ────────────────────────────────────────────────────────────
exports.requestOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Email requis.' });
        }

        // Vérifier que l'email correspond à un admin actif
        const [rows] = await db.query(
            `SELECT id, first_name FROM users
             WHERE email = ? AND role = 'admin' AND is_active = 1`,
            [email]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Aucun administrateur trouvé avec cet email.' });
        }

        const admin = rows[0];

        // Générer et envoyer l'OTP
        const code = await createOTP(admin.id);
        await sendOTPEmail(email, code);

        return res.status(200).json({ message: 'Code OTP envoyé par email.' });

    } catch (err) {
        console.error('requestOTP error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Étape 2 : vérification OTP
// ────────────────────────────────────────────────────────────
exports.verifyOTP = async (req, res) => {
    try {
        const { email, code } = req.body;

        if (!email || !code) {
            return res.status(400).json({ message: 'Email et code OTP requis.' });
        }

        // Récupérer l'admin
        const [rows] = await db.query(
            `SELECT id, first_name, last_name, role, is_first_login
             FROM users WHERE email = ? AND role = 'admin' AND is_active = 1`,
            [email]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Administrateur introuvable.' });
        }

        const admin = rows[0];

        // Vérifier l'OTP
        const isValid = await verifyOTP(admin.id, code);
        if (!isValid) {
            return res.status(401).json({ message: 'Code OTP invalide ou expiré.' });
        }

        // Journaliser dans audit_logs
        await db.query(
            `INSERT INTO audit_logs (user_id, action, target)
             VALUES (?, 'LOGIN', 'admin')`,
            [admin.id]
        );

        const token = generateToken(admin);

        return res.status(200).json({
            message: 'Connexion réussie.',
            token,
            user: {
                id        : admin.id,
                firstName : admin.first_name,
                lastName  : admin.last_name,
                role      : admin.role
            }
        });

    } catch (err) {
        console.error('verifyOTP error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  EMPLOYÉ — Connexion email + mot de passe
// ────────────────────────────────────────────────────────────
exports.employeeLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email et mot de passe requis.' });
        }

        // Récupérer l'employé
        const [rows] = await db.query(
            `SELECT id, first_name, last_name, role, password_hash, is_active, is_first_login
             FROM users WHERE email = ? AND role = 'employee'`,
            [email]
        );

        if (rows.length === 0) {
            // Vérifier s'il est dans les inscriptions en attente
            const [pending] = await db.query(
                `SELECT id, status FROM pending_registrations WHERE email = ?`,
                [email]
            );
            if (pending.length > 0) {
                console.log(`\x1b[33m[LOGIN EMPLOYÉ] Tentative de connexion de ${email} bloquée : inscription toujours en attente (statut: ${pending[0].status})\x1b[0m`);
                return res.status(400).json({
                    message: `Votre inscription est toujours en attente de validation par l'administrateur (statut: ${pending[0].status}).`
                });
            }
            console.log(`\x1b[31m[LOGIN EMPLOYÉ] Tentative de connexion de ${email} échouée : compte inexistant\x1b[0m`);
            return res.status(404).json({ message: 'Compte introuvable.' });
        }

        const employee = rows[0];

        if (employee.is_active === 0) {
            console.log(`\x1b[33m[LOGIN EMPLOYÉ] Tentative de connexion de ${email} bloquée : compte désactivé par l'admin\x1b[0m`);
            return res.status(403).json({ message: 'Votre compte a été désactivé par l\'administrateur.' });
        }

        // Vérifier le mot de passe
        const isValid = await verifyPassword(password, employee.password_hash);
        if (!isValid) {
            return res.status(401).json({ message: 'Mot de passe incorrect.' });
        }

        // Journaliser
        await db.query(
            `INSERT INTO audit_logs (user_id, action, target)
             VALUES (?, 'LOGIN', 'employee')`,
            [employee.id]
        );

        const token = generateToken(employee);

        return res.status(200).json({
            message     : 'Connexion réussie.',
            token,
            isFirstLogin: employee.is_first_login === 1,
            user: {
                id        : employee.id,
                firstName : employee.first_name,
                lastName  : employee.last_name,
                role      : employee.role
            }
        });

    } catch (err) {
        console.error('employeeLogin error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  COMMUN — Changement de mot de passe (1ère connexion)
// ────────────────────────────────────────────────────────────
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Mot de passe actuel et nouveau requis.' });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' });
        }

        // Récupérer le hash actuel
        const [rows] = await db.query(
            `SELECT password_hash FROM users WHERE id = ?`,
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Utilisateur introuvable.' });
        }

        const user = rows[0];

        // Vérifier l'ancien mot de passe
        const isValid = await verifyPassword(currentPassword, user.password_hash);
        if (!isValid) {
            return res.status(401).json({ message: 'Mot de passe actuel incorrect.' });
        }

        // Hasher et sauvegarder le nouveau mot de passe
        const newHash = await hashPassword(newPassword);
        await db.query(
            `UPDATE users SET password_hash = ?, is_first_login = 0 WHERE id = ?`,
            [newHash, userId]
        );

        // Journaliser
        await db.query(
            `INSERT INTO audit_logs (user_id, action, target)
             VALUES (?, 'CHANGE_PASSWORD', ?)`,
            [userId, `user:${userId}`]
        );

        //Recharger l'user pour récupérer is_first_login à 0
        const [updatedRows] = await db.query(
            `SELECT id, role, is_first_login FROM users WHERE id = ?`, [userId]
        );
        const updatedUser = updatedRows[0];

        //Générer un nouveau token avec isFirstLogin = false
        const newToken = generateToken(updatedUser);

        return res.status(200).json({ 
            message: 'Mot de passe changé avec succès.',
            token: newToken,
            user: {
                id: updatedUser.id,
                role:updatedUser.role,
            },
            isFirstLogin: false
        });

    } catch (err) {
        console.error('changePassword error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  COMMUN — Déconnexion
// ────────────────────────────────────────────────────────────
exports.logout = async (req, res) => {
    try {
        await db.query(
            `INSERT INTO audit_logs (user_id, action, target)
             VALUES (?, 'LOGOUT', ?)`,
            [req.user.id, `user:${req.user.id}`]
        );

        return res.status(200).json({ message: 'Déconnexion réussie.' });

    } catch (err) {
        console.error('logout error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};