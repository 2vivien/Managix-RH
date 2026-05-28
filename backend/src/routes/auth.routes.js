const express    = require('express');
const router     = express.Router();
const auth       = require('../middleware/auth');
const controller = require('../controllers/auth.controller');
const db         = require('../config/database');
const transporter = require('../config/mailer');
const { createOTP } = require('../services/otp.service');

// ── Admin (OTP) ──────────────────────────────────────────────
router.post('/admin/request-otp', controller.requestOTP);
router.post('/admin/verify-otp',  controller.verifyOTP);

// ── Employé ──────────────────────────────────────────────────
router.post('/employee/login',    controller.employeeLogin);

// ── Commun (authentifié) ─────────────────────────────────────
router.post('/change-password',   auth, controller.changePassword);
router.post('/logout',            auth, controller.logout);


// Vérifier si un admin existe déjà
router.get('/admin/exists', async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT id FROM users WHERE role = 'admin' LIMIT 1"
        );
        res.json({ exists: rows.length > 0 });
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// Créer le premier admin + envoyer OTP
router.post('/admin/setup', async (req, res) => {
    const { email, first_name, last_name } = req.body;

    if (!email || !first_name || !last_name) {
        return res.status(400).json({ message: 'Tous les champs sont requis.' });
    }

    try {
        // Vérifier qu'aucun admin n'existe déjà
        const [existing] = await db.query(
            "SELECT id FROM users WHERE role = 'admin' LIMIT 1"
        );
        if (existing.length > 0) {
            return res.status(403).json({
                message: 'Un administrateur existe déjà. Utilisez la connexion normale.'
            });
        }

        // Vérifier que l'email n'est pas déjà utilisé
        const [emailCheck] = await db.query(
            "SELECT id FROM users WHERE email = ?", [email]
        );
        if (emailCheck.length > 0) {
            return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
        }

        // Créer l'admin
        const [result] = await db.query(
            `INSERT INTO users (first_name, last_name, email, password_hash, role, is_active, is_first_login, created_at)
             VALUES (?, ?, ?, 'N/A', 'admin', 1, 0, NOW())`,
            [first_name, last_name, email]
        );

        const adminId = result.insertId;

        // Générer et envoyer l'OTP via le service standard
        const otp = await createOTP(adminId);

        await transporter.sendMail({
            from   : process.env.MAIL_FROM || process.env.EMAIL_USER,
            to     : email,
            subject: 'Managix RH — Code OTP premier accès',
            html   : `
                <div style="font-family:sans-serif;max-width:400px;margin:auto">
                    <h2 style="color:#3b82f6">Bienvenue sur Managix RH</h2>
                    <p>Bonjour <strong>${first_name}</strong>,</p>
                    <p>Votre compte administrateur a été créé avec succès.</p>
                    <p>Votre code OTP de connexion est :</p>
                    <div style="font-size:36px;font-weight:bold;letter-spacing:8px;
                                color:#3b82f6;text-align:center;padding:20px 0">
                        ${otp}
                    </div>
                    <p style="color:#888;font-size:12px">
                        Ce code expire dans 10 minutes.
                    </p>
                </div>
            `
        });

        res.json({ message: 'Compte créé. Code OTP envoyé à votre email.' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
