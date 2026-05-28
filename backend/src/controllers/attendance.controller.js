const db = require('../config/database');
const { calculateWorkHours } = require('../services/attendance.service');

// ────────────────────────────────────────────────────────────
//  Utilitaire : récupérer ou créer la ligne du jour
// ────────────────────────────────────────────────────────────
const getOrCreateToday = async (userId) => {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    const [rows] = await db.query(
        `SELECT * FROM attendance WHERE user_id = ? AND date = ?`,
        [userId, today]
    );

    if (rows.length > 0) return rows[0];

    // Créer la ligne du jour si elle n'existe pas
    const [result] = await db.query(
        `INSERT INTO attendance (user_id, date) VALUES (?, ?)`,
        [userId, today]
    );

    const [newRow] = await db.query(
        `SELECT * FROM attendance WHERE id = ?`, [result.insertId]
    );

    return newRow[0];
};

// ────────────────────────────────────────────────────────────
//  EMPLOYÉ — Pointer l'arrivée (auto à la connexion)
// ────────────────────────────────────────────────────────────
exports.checkIn = async (req, res) => {
    try {
        const userId = req.user.id;
        const record = await getOrCreateToday(userId);

        if (record.arrival_time) {
            return res.status(400).json({ message: 'Arrivée déjà pointée aujourd\'hui.' });
        }

        await db.query(
            `UPDATE attendance SET arrival_time = NOW() WHERE id = ?`,
            [record.id]
        );

        const [updated] = await db.query(
            `SELECT * FROM attendance WHERE id = ?`, [record.id]
        );

        return res.status(200).json({
            message  : 'Arrivée pointée avec succès.',
            attendance: updated[0]
        });

    } catch (err) {
        console.error('checkIn error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  EMPLOYÉ — Pointer début de pause
// ────────────────────────────────────────────────────────────
exports.breakStart = async (req, res) => {
    try {
        const userId = req.user.id;
        const record = await getOrCreateToday(userId);

        if (!record.arrival_time) {
            return res.status(400).json({ message: 'Vous devez d\'abord pointer votre arrivée.' });
        }

        if (record.break_start_time) {
            return res.status(400).json({ message: 'Début de pause déjà pointé.' });
        }

        if (record.departure_time) {
            return res.status(400).json({ message: 'Vous avez déjà pointé votre départ.' });
        }

        await db.query(
            `UPDATE attendance SET break_start_time = NOW() WHERE id = ?`,
            [record.id]
        );

        const [updated] = await db.query(
            `SELECT * FROM attendance WHERE id = ?`, [record.id]
        );

        return res.status(200).json({
            message   : 'Début de pause pointé avec succès.',
            attendance: updated[0]
        });

    } catch (err) {
        console.error('breakStart error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  EMPLOYÉ — Pointer fin de pause
// ────────────────────────────────────────────────────────────
exports.breakEnd = async (req, res) => {
    try {
        const userId = req.user.id;
        const record = await getOrCreateToday(userId);

        if (!record.break_start_time) {
            return res.status(400).json({ message: 'Vous devez d\'abord pointer le début de pause.' });
        }

        if (record.break_end_time) {
            return res.status(400).json({ message: 'Fin de pause déjà pointée.' });
        }

        if (record.departure_time) {
            return res.status(400).json({ message: 'Vous avez déjà pointé votre départ.' });
        }

        await db.query(
            `UPDATE attendance SET break_end_time = NOW() WHERE id = ?`,
            [record.id]
        );

        const [updated] = await db.query(
            `SELECT * FROM attendance WHERE id = ?`, [record.id]
        );

        return res.status(200).json({
            message   : 'Fin de pause pointée avec succès.',
            attendance: updated[0]
        });

    } catch (err) {
        console.error('breakEnd error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  EMPLOYÉ — Pointer le départ
// ────────────────────────────────────────────────────────────
exports.checkOut = async (req, res) => {
    try {
        const userId = req.user.id;
        const record = await getOrCreateToday(userId);

        if (!record.arrival_time) {
            return res.status(400).json({ message: 'Vous devez d\'abord pointer votre arrivée.' });
        }

        if (record.departure_time) {
            return res.status(400).json({ message: 'Départ déjà pointé aujourd\'hui.' });
        }

        // Calculer les heures travaillées
        const workHours = calculateWorkHours(
            record.arrival_time,
            new Date(),
            record.break_start_time,
            record.break_end_time
        );

        await db.query(
            `UPDATE attendance
             SET departure_time = NOW(), work_hours = ?
             WHERE id = ?`,
            [workHours, record.id]
        );

        const [updated] = await db.query(
            `SELECT * FROM attendance WHERE id = ?`, [record.id]
        );

        return res.status(200).json({
            message   : `Départ pointé. Heures travaillées : ${workHours}h`,
            attendance: updated[0]
        });

    } catch (err) {
        console.error('checkOut error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  EMPLOYÉ — Pointage du jour
// ────────────────────────────────────────────────────────────
exports.getMyToday = async (req, res) => {
    try {
        const userId = req.user.id;
        const today  = new Date().toISOString().split('T')[0];

        const [rows] = await db.query(
            `SELECT * FROM attendance WHERE user_id = ? AND date = ?`,
            [userId, today]
        );

        return res.status(200).json({
            attendance: rows.length > 0 ? rows[0] : null
        });

    } catch (err) {
        console.error('getMyToday error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  EMPLOYÉ — Historique de ses pointages
// ────────────────────────────────────────────────────────────
exports.getMyHistory = async (req, res) => {
    try {
        const userId      = req.user.id;
        const { from, to } = req.query; // ?from=2026-01-01&to=2026-01-31

        let query  = `SELECT * FROM attendance WHERE user_id = ?`;
        let params = [userId];

        if (from) { query += ` AND date >= ?`; params.push(from); }
        if (to)   { query += ` AND date <= ?`; params.push(to);   }

        query += ` ORDER BY date DESC`;

        const [rows] = await db.query(query, params);

        return res.status(200).json({ history: rows });

    } catch (err) {
        console.error('getMyHistory error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Tous les pointages du jour
// ────────────────────────────────────────────────────────────
exports.getAllToday = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        const [rows] = await db.query(`
            SELECT
                a.*,
                u.first_name, u.last_name,
                u.position,   u.email
            FROM attendance a
            JOIN users u ON u.id = a.user_id
            WHERE a.date = ?
            ORDER BY a.arrival_time ASC
        `, [today]);

        return res.status(200).json({ attendance: rows });

    } catch (err) {
        console.error('getAllToday error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Historique d'un employé spécifique
// ────────────────────────────────────────────────────────────
exports.getByUser = async (req, res) => {
    try {
        const { userId }   = req.params;
        const { from, to } = req.query;

        let query  = `
            SELECT a.*, u.first_name, u.last_name
            FROM attendance a
            JOIN users u ON u.id = a.user_id
            WHERE a.user_id = ?
        `;
        let params = [userId];

        if (from) { query += ` AND a.date >= ?`; params.push(from); }
        if (to)   { query += ` AND a.date <= ?`; params.push(to);   }

        query += ` ORDER BY a.date DESC`;

        const [rows] = await db.query(query, params);

        return res.status(200).json({ history: rows });

    } catch (err) {
        console.error('getByUser error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};