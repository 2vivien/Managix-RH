const db = require('../config/database');

// ────────────────────────────────────────────────────────────
//  Consulter son profil
// ────────────────────────────────────────────────────────────
exports.getMyProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(`
            SELECT
                u.id, u.first_name, u.last_name,
                u.email, u.phone, u.position,
                u.seniority, u.avatar_url, u.role,
                u.created_at,
                d.name AS department
            FROM users u
            LEFT JOIN departments d ON d.id = u.department_id
            WHERE u.id = ?
        `, [userId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Utilisateur introuvable.' });
        }

        return res.status(200).json({ profile: rows[0] });

    } catch (err) {
        console.error('getMyProfile error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  Modifier son profil
//  Champs modifiables : first_name, last_name, phone, avatar_url
//  Champs non modifiables : email, role, position, seniority
// ────────────────────────────────────────────────────────────
exports.updateMyProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { first_name, last_name, phone, avatar_url } = req.body;

        if (!first_name && !last_name && !phone && !avatar_url) {
            return res.status(400).json({ message: 'Aucune donnée à mettre à jour.' });
        }

        await db.query(`
            UPDATE users SET
                first_name = COALESCE(?, first_name),
                last_name  = COALESCE(?, last_name),
                phone      = COALESCE(?, phone),
                avatar_url = COALESCE(?, avatar_url)
            WHERE id = ?
        `, [first_name, last_name, phone, avatar_url, userId]);

        // Retourner le profil mis à jour
        const [rows] = await db.query(`
            SELECT
                u.id, u.first_name, u.last_name,
                u.email, u.phone, u.position,
                u.seniority, u.avatar_url, u.role,
                d.name AS department
            FROM users u
            LEFT JOIN departments d ON d.id = u.department_id
            WHERE u.id = ?
        `, [userId]);

        return res.status(200).json({
            message : 'Profil mis à jour avec succès.',
            profile : rows[0]
        });

    } catch (err) {
        console.error('updateMyProfile error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};