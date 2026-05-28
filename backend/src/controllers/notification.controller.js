const db = require('../config/database');

// ────────────────────────────────────────────────────────────
//  Mes notifications
// ────────────────────────────────────────────────────────────
exports.getMyNotifications = async (req, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(`
            SELECT * FROM notifications
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 50
        `, [userId]);

        const [unread] = await db.query(`
            SELECT COUNT(*) AS count
            FROM notifications
            WHERE user_id = ? AND is_read = 0
        `, [userId]);

        return res.status(200).json({
            notifications : rows,
            unreadCount   : unread[0].count
        });

    } catch (err) {
        console.error('getMyNotifications error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  Marquer une notification comme lue
// ────────────────────────────────────────────────────────────
exports.markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        await db.query(`
            UPDATE notifications
            SET is_read = 1
            WHERE id = ? AND user_id = ?
        `, [id, userId]);

        return res.status(200).json({ message: 'Notification marquée comme lue.' });

    } catch (err) {
        console.error('markAsRead error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  Marquer toutes les notifications comme lues
// ────────────────────────────────────────────────────────────
exports.markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.id;

        await db.query(`
            UPDATE notifications
            SET is_read = 1
            WHERE user_id = ? AND is_read = 0
        `, [userId]);

        return res.status(200).json({ message: 'Toutes les notifications marquées comme lues.' });

    } catch (err) {
        console.error('markAllAsRead error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};