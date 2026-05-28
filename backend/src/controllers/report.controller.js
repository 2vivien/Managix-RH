const db = require('../config/database');

// ────────────────────────────────────────────────────────────
//  ADMIN — Générer un rapport sur une période donnée
//  Paramètres : ?from=2026-01-01&to=2026-01-31
// ────────────────────────────────────────────────────────────
exports.generateReport = async (req, res) => {
    try {
        const { from, to } = req.query;

        if (!from || !to) {
            return res.status(400).json({ message: 'Les paramètres from et to sont requis.' });
        }

        if (new Date(from) > new Date(to)) {
            return res.status(400).json({ message: 'La date from doit être avant la date to.' });
        }

        // ── 1. Résumé global ────────────────────────────────
        const [summary] = await db.query(`
            SELECT
                COUNT(DISTINCT a.user_id)         AS employees_tracked,
                COUNT(a.id)                       AS total_days_worked,
                ROUND(SUM(a.work_hours), 2)       AS total_work_hours,
                ROUND(AVG(a.work_hours), 2)       AS avg_work_hours_per_day
            FROM attendance a
            WHERE a.date BETWEEN ? AND ?
        `, [from, to]);

        // ── 2. Détail par employé ────────────────────────────
        const [employees] = await db.query(`
            SELECT
                u.id,
                u.first_name,
                u.last_name,
                u.position,
                COUNT(a.id)                   AS days_present,
                ROUND(SUM(a.work_hours), 2)   AS total_hours,
                ROUND(AVG(a.work_hours), 2)   AS avg_hours,
                (
                    SELECT COUNT(*) FROM leaves l
                    WHERE l.user_id = u.id
                    AND l.status = 'approved'
                    AND l.start_date <= ? AND l.end_date >= ?
                ) AS leave_days
            FROM users u
            LEFT JOIN attendance a
                ON a.user_id = u.id
                AND a.date BETWEEN ? AND ?
            WHERE u.role = 'employee' AND u.is_active = 1
            GROUP BY u.id
            ORDER BY u.last_name ASC
        `, [to, from, from, to]);

        // ── 3. Statistiques congés sur la période ───────────
        const [leaveStats] = await db.query(`
            SELECT
                COUNT(*)                     AS total_requests,
                SUM(status = 'approved')     AS approved,
                SUM(status = 'rejected')     AS rejected,
                SUM(status = 'pending')      AS pending
            FROM leaves
            WHERE start_date <= ? AND end_date >= ?
        `, [to, from]);

        return res.status(200).json({
            period    : { from, to },
            summary   : summary[0],
            employees,
            leaveStats: leaveStats[0]
        });

    } catch (err) {
        console.error('generateReport error:', err);
        return res.status(500).json({ message: 'Erreur serveur.', error: err.message });
    }
};