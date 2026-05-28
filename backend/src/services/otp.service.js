const db          = require('../config/database');
const generateOTP = require('../utils/generateOTP');

const OTP_EXPIRES_MINUTES = parseInt(process.env.OTP_EXPIRES_MINUTES) || 10;

/**
 * Génère un OTP, invalide les anciens et le sauvegarde en BDD
 * @param {number} userId
 * @returns {string} le code OTP généré
 */
const createOTP = async (userId) => {
    // Invalider tous les anciens OTP de cet utilisateur
    await db.query(
        `UPDATE otps SET used = 1 WHERE user_id = ? AND used = 0`,
        [userId]
    );

    const code      = generateOTP();
    const expiresAt = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);
    
    // Formater en YYYY-MM-DD HH:mm:ss local pour SQLite et MySQL
    const pad = (n) => String(n).padStart(2, '0');
    const formattedExpiresAt = `${expiresAt.getFullYear()}-${pad(expiresAt.getMonth() + 1)}-${pad(expiresAt.getDate())} ${pad(expiresAt.getHours())}:${pad(expiresAt.getMinutes())}:${pad(expiresAt.getSeconds())}`;

    await db.query(
        `INSERT INTO otps (user_id, code, expires_at) VALUES (?, ?, ?)`,
        [userId, code, formattedExpiresAt]
    );

    return code;
};

/**
 * Vérifie un OTP soumis par l'utilisateur
 * @param {number} userId
 * @param {string} code
 * @returns {boolean}
 */
const verifyOTP = async (userId, code) => {
    const [rows] = await db.query(
        `SELECT id FROM otps
         WHERE user_id = ? AND code = ? AND used = 0 AND expires_at > datetime('now', 'localtime')
         ORDER BY created_at DESC LIMIT 1`,
        [userId, code]
    );

    if (rows.length === 0) return false;

    // Marquer l'OTP comme utilisé
    await db.query(`UPDATE otps SET used = 1 WHERE id = ?`, [rows[0].id]);

    return true;
};

/**
 * Génère un OTP pour un email (avant création d'un utilisateur)
 * @param {string} email
 * @returns {string} le code OTP généré
 */
const createEmailOTP = async (email) => {
    // Supprimer l'éventuel ancien OTP de cet email
    await db.query(
        `DELETE FROM otp_codes WHERE email = ?`,
        [email]
    );

    const code      = generateOTP();
    const expiresAt = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);
    
    // Formater en YYYY-MM-DD HH:mm:ss local
    const pad = (n) => String(n).padStart(2, '0');
    const formattedExpiresAt = `${expiresAt.getFullYear()}-${pad(expiresAt.getMonth() + 1)}-${pad(expiresAt.getDate())} ${pad(expiresAt.getHours())}:${pad(expiresAt.getMinutes())}:${pad(expiresAt.getSeconds())}`;

    await db.query(
        `INSERT INTO otp_codes (email, code, expires_at) VALUES (?, ?, ?)`,
        [email, code, formattedExpiresAt]
    );

    return code;
};

/**
 * Vérifie un OTP soumis pour un email
 * @param {string} email
 * @param {string} code
 * @returns {boolean}
 */
const verifyEmailOTP = async (email, code) => {
    const [rows] = await db.query(
        `SELECT code, expires_at FROM otp_codes
         WHERE email = ? AND code = ? AND expires_at > datetime('now', 'localtime')`,
        [email, code]
    );

    if (rows.length === 0) return false;

    // Supprimer l'OTP après usage
    await db.query(`DELETE FROM otp_codes WHERE email = ?`, [email]);

    return true;
};

module.exports = { createOTP, verifyOTP, createEmailOTP, verifyEmailOTP };