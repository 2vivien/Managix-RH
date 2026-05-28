const db                      = require('../config/database');
const { generateTempPassword, hashPassword } = require('../services/password.service');
const {
    sendPasswordEmail,
    sendRejectionEmail,
    sendOTPEmail
} = require('../services/mailer.service');
const { createEmailOTP, verifyEmailOTP } = require('../services/otp.service');

// ────────────────────────────────────────────────────────────
//  PUBLIC — Demander un code OTP pour s'inscrire
// ────────────────────────────────────────────────────────────
exports.requestRegistrationOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Email requis.' });
        }

        // Vérifier si l'email existe déjà dans users ou pending_registrations
        const [existingUser] = await db.query(
            `SELECT id FROM users WHERE email = ?`, [email]
        );
        if (existingUser.length > 0) {
            return res.status(409).json({ message: 'Un compte avec cet email existe déjà.' });
        }

        const [existingReg] = await db.query(
            `SELECT id, status FROM pending_registrations WHERE email = ?`, [email]
        );
        if (existingReg.length > 0) {
            if (existingReg[0].status === 'pending') {
                return res.status(409).json({ message: 'Une demande avec cet email est déjà en attente.' });
            }
            if (existingReg[0].status === 'approved') {
                return res.status(409).json({ message: 'Cet email est déjà approuvé.' });
            }
        }

        // Générer l'OTP e-mail
        const code = await createEmailOTP(email);

        // Envoyer l'OTP
        await sendOTPEmail(email, code);

        return res.status(200).json({ message: 'Code OTP de vérification envoyé à votre adresse e-mail.' });

    } catch (err) {
        console.error('requestRegistrationOTP error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  PUBLIC — Soumettre une inscription avec OTP et Mot de passe
// ────────────────────────────────────────────────────────────
exports.submitRegistration = async (req, res) => {
    try {
        const { first_name, last_name, email, phone, position, seniority, password, otp } = req.body;

        if (!first_name || !last_name || !email || !password || !otp) {
            return res.status(400).json({ message: 'Nom, prénom, email, mot de passe et code OTP sont requis.' });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 8 caractères.' });
        }

        // Vérifier l'OTP
        const isOtpValid = await verifyEmailOTP(email, otp);
        if (!isOtpValid) {
            return res.status(401).json({ message: 'Code OTP invalide ou expiré.' });
        }

        // Vérifier si l'email existe déjà dans users ou pending_registrations (double check)
        const [existingUser] = await db.query(
            `SELECT id FROM users WHERE email = ?`, [email]
        );
        if (existingUser.length > 0) {
            return res.status(409).json({ message: 'Un compte avec cet email existe déjà.' });
        }

        const [existingReg] = await db.query(
            `SELECT id, status FROM pending_registrations WHERE email = ?`, [email]
        );
        if (existingReg.length > 0) {
            if (existingReg[0].status === 'pending') {
                return res.status(409).json({ message: 'Une demande avec cet email est déjà en attente.' });
            }
            if (existingReg[0].status === 'approved') {
                return res.status(409).json({ message: 'Cet email est déjà approuvé.' });
            }
        }

        // Hasher le mot de passe de l'utilisateur
        const hashedPassword = await hashPassword(password);

        // Insérer avec password_hash
        await db.query(
            `INSERT INTO pending_registrations
                (first_name, last_name, email, phone, position, seniority, password_hash)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [first_name, last_name, email, phone || null, position || null, seniority || null, hashedPassword]
        );

        return res.status(201).json({ message: 'Inscription soumise avec succès. En attente de validation.' });

    } catch (err) {
        console.error('submitRegistration error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Liste de toutes les inscriptions
// ────────────────────────────────────────────────────────────
exports.getAllRegistrations = async (req, res) => {
    try {
        const { status } = req.query; // filtre optionnel ?status=pending

        let query  = `SELECT * FROM pending_registrations`;
        let params = [];

        if (status) {
            query += ` WHERE status = ?`;
            params.push(status);
        }

        query += ` ORDER BY created_at DESC`;

        const [rows] = await db.query(query, params);

        return res.status(200).json({ registrations: rows });

    } catch (err) {
        console.error('getAllRegistrations error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Statistiques des inscriptions
// ────────────────────────────────────────────────────────────
exports.getStats = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT
                COUNT(*)                                      AS total,
                SUM(status = 'pending')                       AS pending,
                SUM(status = 'approved')                      AS approved,
                SUM(status = 'rejected')                      AS rejected
             FROM pending_registrations`
        );

        return res.status(200).json({ stats: rows[0] });

    } catch (err) {
        console.error('getStats error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Approuver une inscription
// ────────────────────────────────────────────────────────────
exports.approveRegistration = async (req, res) => {
    try {
        const { id }    = req.params;
        const adminId   = req.user.id;

        // Récupérer l'inscription
        const [rows] = await db.query(
            `SELECT * FROM pending_registrations WHERE id = ?`, [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Inscription introuvable.' });
        }

        const reg = rows[0];

        if (reg.status !== 'pending') {
            return res.status(400).json({ message: `Cette inscription est déjà ${reg.status}.` });
        }

        let hash = reg.password_hash;
        let plainPassword = null;

        // Si aucun mot de passe n'a été spécifié à l'inscription (anciennes données), générer un MDP temporaire
        if (!hash) {
            const temp = await generateTempPassword();
            hash = temp.hash;
            plainPassword = temp.plain;
        }

        // Créer le compte employé dans users
        const [result] = await db.query(
            `INSERT INTO users
                (first_name, last_name, email, phone, position, seniority,
                 role, password_hash, is_active, is_first_login)
             VALUES (?, ?, ?, ?, ?, ?, 'employee', ?, 1, ?)`,
            [
                reg.first_name, reg.last_name, reg.email,
                reg.phone, reg.position, reg.seniority, hash,
                plainPassword ? 1 : 0 // Si mot de passe temporaire : is_first_login = 1, sinon 0 (déjà défini)
            ]
        );

        const newUserId = result.insertId;

        // Mettre à jour le statut de l'inscription
        await db.query(
            `UPDATE pending_registrations
             SET status = 'approved', decided_by = ?, decided_at = datetime('now', 'localtime')
             WHERE id = ?`,
            [adminId, id]
        );

        // Créer une notification pour l'employé
        await db.query(
            `INSERT INTO notifications (user_id, type, message)
             VALUES (?, 'registration_approved',
             'Votre inscription a été approuvée. Bienvenue sur Managix RH !')`,
            [newUserId]
        );

        // Journaliser
        await db.query(
            `INSERT INTO audit_logs (user_id, action, target, details)
             VALUES (?, 'APPROVE_REG', ?, ?)`,
            [adminId, `registration:${id}`, JSON.stringify({ newUserId, email: reg.email })]
        );

        // Envoyer l'email d'activation (avec le mot de passe temporaire ou message de bienvenue)
        await sendPasswordEmail(reg.email, reg.first_name, plainPassword);

        return res.status(200).json({ message: `Inscription de ${reg.first_name} ${reg.last_name} approuvée.` });

    } catch (err) {
        console.error('approveRegistration error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Rejeter une inscription
// ────────────────────────────────────────────────────────────
exports.rejectRegistration = async (req, res) => {
    try {
        const { id }  = req.params;
        const adminId = req.user.id;

        const [rows] = await db.query(
            `SELECT * FROM pending_registrations WHERE id = ?`, [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Inscription introuvable.' });
        }

        const reg = rows[0];

        if (reg.status !== 'pending') {
            return res.status(400).json({ message: `Cette inscription est déjà ${reg.status}.` });
        }

        // Mettre à jour le statut
        await db.query(
            `UPDATE pending_registrations
             SET status = 'rejected', decided_by = ?, decided_at = NOW()
             WHERE id = ?`,
            [adminId, id]
        );

        // Journaliser
        await db.query(
            `INSERT INTO audit_logs (user_id, action, target)
             VALUES (?, 'REJECT_REG', ?)`,
            [adminId, `registration:${id}`]
        );

        // Envoyer email de rejet
        await sendRejectionEmail(reg.email, reg.first_name);

        return res.status(200).json({ message: `Inscription de ${reg.first_name} ${reg.last_name} rejetée.` });

    } catch (err) {
        console.error('rejectRegistration error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};