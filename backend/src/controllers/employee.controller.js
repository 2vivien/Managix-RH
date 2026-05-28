const db = require('../config/database');

// ────────────────────────────────────────────────────────────
//  ADMIN — Liste des employés avec statut de présence
// ────────────────────────────────────────────────────────────
exports.getAllEmployees = async (req, res) => {
    try {
        const { position } = req.query; // filtre optionnel ?position=Comptable

        let query = `
            SELECT
                u.id,
                u.first_name,
                u.last_name,
                u.email,
                u.phone,
                u.position,
                u.seniority,
                u.avatar_url,
                u.is_active,
                d.name AS department,
                -- Statut de présence calculé
                CASE
                    WHEN l.id IS NOT NULL THEN 'en_conge'
                    WHEN a.arrival_time IS NOT NULL THEN 'present'
                    ELSE 'absent'
                END AS presence_status
            FROM users u
            LEFT JOIN departments d
                ON u.department_id = d.id
            -- Congé approuvé couvrant aujourd'hui
            LEFT JOIN leaves l
                ON l.user_id = u.id
                AND l.status = 'approved'
                AND CURDATE() BETWEEN l.start_date AND l.end_date
            -- Pointage du jour
            LEFT JOIN attendance a
                ON a.user_id = u.id
                AND a.date = CURDATE()
            WHERE u.role = 'employee' AND u.is_active = 1
        `;

        const params = [];

        if (position) {
            query += ` AND u.position = ?`;
            params.push(position);
        }

        query += ` ORDER BY u.last_name ASC`;

        const [rows] = await db.query(query, params);

        return res.status(200).json({ employees: rows });

    } catch (err) {
        console.error('getAllEmployees error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Statistiques présence du jour
// ────────────────────────────────────────────────────────────
exports.getStats = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                COUNT(u.id) AS total,
                SUM(
                    CASE WHEN l.id IS NOT NULL THEN 1 ELSE 0 END
                ) AS en_conge,
                SUM(
                    CASE WHEN l.id IS NULL AND a.arrival_time IS NOT NULL THEN 1 ELSE 0 END
                ) AS present,
                SUM(
                    CASE WHEN l.id IS NULL AND a.arrival_time IS NULL THEN 1 ELSE 0 END
                ) AS absent
            FROM users u
            LEFT JOIN leaves l
                ON l.user_id = u.id
                AND l.status = 'approved'
                AND CURDATE() BETWEEN l.start_date AND l.end_date
            LEFT JOIN attendance a
                ON a.user_id = u.id
                AND a.date = CURDATE()
            WHERE u.role = 'employee' AND u.is_active = 1
        `);

        return res.status(200).json({ stats: rows[0] });

    } catch (err) {
        console.error('getStats error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Détail d'un employé
// ────────────────────────────────────────────────────────────
exports.getEmployeeById = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query(`
            SELECT
                u.id, u.first_name, u.last_name, u.email,
                u.phone, u.position, u.seniority,
                u.avatar_url, u.is_active, u.created_at,
                d.name AS department
            FROM users u
            LEFT JOIN departments d ON u.department_id = d.id
            WHERE u.id = ? AND u.role = 'employee'
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Employé introuvable.' });
        }

        return res.status(200).json({ employee: rows[0] });

    } catch (err) {
        console.error('getEmployeeById error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Modifier un employé
// ────────────────────────────────────────────────────────────
exports.updateEmployee = async (req, res) => {
    try {
        const { id }      = req.params;
        const adminId     = req.user.id;
        const {
            first_name, last_name, phone,
            position, seniority, department_id, is_active
        } = req.body;

        // Vérifier que l'employé existe
        const [rows] = await db.query(
            `SELECT id FROM users WHERE id = ? AND role = 'employee'`, [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Employé introuvable.' });
        }

        await db.query(`
            UPDATE users SET
                first_name    = COALESCE(?, first_name),
                last_name     = COALESCE(?, last_name),
                phone         = COALESCE(?, phone),
                position      = COALESCE(?, position),
                seniority     = COALESCE(?, seniority),
                department_id = COALESCE(?, department_id),
                is_active     = COALESCE(?, is_active)
            WHERE id = ?
        `, [
            first_name, last_name, phone,
            position, seniority, department_id, is_active, id
        ]);

        // Journaliser
        await db.query(
            `INSERT INTO audit_logs (user_id, action, target, details)
             VALUES (?, 'UPDATE_EMPLOYEE', ?, ?)`,
            [adminId, `user:${id}`, JSON.stringify(req.body)]
        );

        return res.status(200).json({ message: 'Employé mis à jour avec succès.' });

    } catch (err) {
        console.error('updateEmployee error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};

// ────────────────────────────────────────────────────────────
//  ADMIN — Supprimer un employé
// ────────────────────────────────────────────────────────────
exports.deleteEmployee = async (req, res) => {
    try {
        const { id }  = req.params;
        const adminId = req.user.id;

        const [rows] = await db.query(
            `SELECT id, first_name, last_name FROM users
             WHERE id = ? AND role = 'employee'`, [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Employé introuvable.' });
        }

        const employee = rows[0];

        // Désactiver plutôt que supprimer (préserve l'historique)
        await db.query(
            `UPDATE users SET is_active = 0 WHERE id = ?`, [id]
        );

        // Journaliser
        await db.query(
            `INSERT INTO audit_logs (user_id, action, target, details)
             VALUES (?, 'DELETE_EMPLOYEE', ?, ?)`,
            [
                adminId,
                `user:${id}`,
                JSON.stringify({ name: `${employee.first_name} ${employee.last_name}` })
            ]
        );

        return res.status(200).json({
            message: `Employé ${employee.first_name} ${employee.last_name} supprimé avec succès.`
        });

    } catch (err) {
        console.error('deleteEmployee error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};