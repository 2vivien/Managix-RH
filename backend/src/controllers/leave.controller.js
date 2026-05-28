const db = require('../config/database');

// ────────────────────────────────────────────────────────────
//  EMPLOYÉ — Créer une demande de congé
// ────────────────────────────────────────────────────────────
exports.createLeave = async (req, res) => {
    try {
        const userId             = req.user.id;
        const { start_date, end_date, reason } = req.body;

        if (!start_date || !end_date) {
            return res.status(400).json({ message: 'Date de début et de fin requises.' });
        }

        if (new Date(start_date) > new Date(end_date)) {
            return res.status(400).json({ message: 'La date de début doit être avant la date de fin.' });
        }

        if (new Date(start_date) < new Date()) {
            return res.status(400).json({ message: 'La date de début ne peut pas être dans le passé.' });
        }

        // Vérifier qu'il n'y a pas de chevauchement avec une demande existante
        const [overlap] = await db.query(`
            SELECT id FROM leaves
            WHERE user_id = ?
            AND status != 'rejected'
            AND (
                start_date BETWEEN ? AND ?
                OR end_date BETWEEN ? AND ?
                OR (start_date <= ? AND end_date >= ?)
            )
        `, [userId, start_date, end_date, start_date, end_date, start_date, end_date]);

        if (overlap.length > 0) {
            return res.status(409).json({ message: 'Une demande de congé existe déjà sur cette période.' });
        }

        const [result] = await db.query(`
            INSERT INTO leaves (user_id, start_date, end_date, reason)
            VALUES (?, ?, ?, ?)
        `, [userId, start_date, end_date, reason || null]);

        return res.status(201).json({
            message : 'Demande de congé soumise avec succès.',
            leaveId : result.insertId
        });

    } catch (err) {
        console.error('createLeave error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  EMPLOYÉ — Mes demandes de congé
// ────────────────────────────────────────────────────────────
exports.getMyLeaves = async (req, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(`
            SELECT
                l.*,
                DATEDIFF(l.end_date, l.start_date) + 1 AS nb_days
            FROM leaves l
            WHERE l.user_id = ?
            ORDER BY l.created_at DESC
        `, [userId]);

        return res.status(200).json({ leaves: rows });

    } catch (err) {
        console.error('getMyLeaves error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Toutes les demandes de congé
// ────────────────────────────────────────────────────────────
exports.getAllLeaves = async (req, res) => {
    try {
        const { status } = req.query; // filtre optionnel ?status=pending

        let query = `
            SELECT
                l.*,
                DATEDIFF(l.end_date, l.start_date) + 1 AS nb_days,
                u.first_name, u.last_name,
                u.email,      u.position
            FROM leaves l
            JOIN users u ON u.id = l.user_id
        `;
        const params = [];

        if (status) {
            query += ` WHERE l.status = ?`;
            params.push(status);
        }

        query += ` ORDER BY l.created_at DESC`;

        const [rows] = await db.query(query, params);

        return res.status(200).json({ leaves: rows });

    } catch (err) {
        console.error('getAllLeaves error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Statistiques des congés
// ────────────────────────────────────────────────────────────
exports.getStats = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                COUNT(*)                         AS total,
                SUM(status = 'pending')          AS pending,
                SUM(status = 'approved')         AS approved,
                SUM(status = 'rejected')         AS rejected
            FROM leaves
        `);

        return res.status(200).json({ stats: rows[0] });

    } catch (err) {
        console.error('getStats error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Approuver une demande
// ────────────────────────────────────────────────────────────
exports.approveLeave = async (req, res) => {
    try {
        const { id }  = req.params;
        const adminId = req.user.id;

        const [rows] = await db.query(
            `SELECT l.*, u.first_name FROM leaves l
             JOIN users u ON u.id = l.user_id
             WHERE l.id = ?`, [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Demande introuvable.' });
        }

        const leave = rows[0];

        if (leave.status !== 'pending') {
            return res.status(400).json({ message: `Cette demande est déjà ${leave.status}.` });
        }

        // Mettre à jour le statut
        await db.query(`
            UPDATE leaves
            SET status = 'approved', decided_by = ?, decided_at = NOW()
            WHERE id = ?
        `, [adminId, id]);

        // Notifier l'employé
        await db.query(`
            INSERT INTO notifications (user_id, type, message)
            VALUES (?, 'leave_approved', ?)
        `, [
            leave.user_id,
            `Votre demande de congé du ${leave.start_date} au ${leave.end_date} a été approuvée.`
        ]);

        // Journaliser
        await db.query(`
            INSERT INTO audit_logs (user_id, action, target, details)
            VALUES (?, 'APPROVE_LEAVE', ?, ?)
        `, [adminId, `leave:${id}`, JSON.stringify({ userId: leave.user_id })]);

        return res.status(200).json({ message: 'Demande de congé approuvée.' });

    } catch (err) {
        console.error('approveLeave error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Rejeter une demande
// ────────────────────────────────────────────────────────────
exports.rejectLeave = async (req, res) => {
    try {
        const { id }  = req.params;
        const adminId = req.user.id;

        const [rows] = await db.query(
            `SELECT l.*, u.first_name FROM leaves l
             JOIN users u ON u.id = l.user_id
             WHERE l.id = ?`, [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Demande introuvable.' });
        }

        const leave = rows[0];

        if (leave.status !== 'pending') {
            return res.status(400).json({ message: `Cette demande est déjà ${leave.status}.` });
        }

        // Mettre à jour le statut
        await db.query(`
            UPDATE leaves
            SET status = 'rejected', decided_by = ?, decided_at = NOW()
            WHERE id = ?
        `, [adminId, id]);

        // Notifier l'employé
        await db.query(`
            INSERT INTO notifications (user_id, type, message)
            VALUES (?, 'leave_rejected', ?)
        `, [
            leave.user_id,
            `Votre demande de congé du ${leave.start_date} au ${leave.end_date} a été rejetée.`
        ]);

        // Journaliser
        await db.query(`
            INSERT INTO audit_logs (user_id, action, target, details)
            VALUES (?, 'REJECT_LEAVE', ?, ?)
        `, [adminId, `leave:${id}`, JSON.stringify({ userId: leave.user_id })]);

        return res.status(200).json({ message: 'Demande de congé rejetée.' });

    } catch (err) {
        console.error('rejectLeave error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};