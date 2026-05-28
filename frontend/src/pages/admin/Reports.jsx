import { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MdBarChart, MdDownload } from 'react-icons/md';

export default function AdminReports() {
    const [filters, setFilters]   = useState({
        from: new Date(new Date().setDate(1)).toISOString().split('T')[0],
        to  : new Date().toISOString().split('T')[0]
    });
    const [report, setReport]     = useState(null);
    const [loading, setLoading]   = useState(false);

    const fetchReport = async () => {
        if (!filters.from || !filters.to) {
            return toast.error('Veuillez choisir une période.');
        }
        setLoading(true);
        try {
            const res = await api.get('/reports', { params: filters });
            setReport(res.data);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors de la génération.');
        } finally {
            setLoading(false);
        }
    };

    const exportCSV = () => {
        if (!report) return;
        const headers = ['Nom', 'Prénom', 'Poste', 'Jours présents', 'Total heures', 'Moy. heures', 'Jours congé'];
        const rows = report.employees.map(e => [
            e.last_name, e.first_name, e.position || '',
            e.days_present, e.total_hours, e.avg_hours, e.leave_days
        ]);
        const csv = [headers, ...rows]
            .map(r => r.join(';'))
            .join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `rapport_${filters.from}_${filters.to}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-white">Rapports</h2>
                <p className="text-slate-400 text-sm mt-1">
                    Générez des rapports de présence par période
                </p>
            </div>

            {/* Filtres */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5
                            flex flex-wrap gap-4 items-end">
                <div>
                    <label className="block text-xs text-slate-400 mb-1">Du</label>
                    <input
                        type="date"
                        value={filters.from}
                        onChange={(e) => setFilters({ ...filters, from: e.target.value })}
                        className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2
                                   text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-1">Au</label>
                    <input
                        type="date"
                        value={filters.to}
                        onChange={(e) => setFilters({ ...filters, to: e.target.value })}
                        className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2
                                   text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                </div>
                <button
                    onClick={fetchReport}
                    disabled={loading}
                    className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700
                               disabled:opacity-50 rounded-lg text-sm font-medium transition"
                >
                    <MdBarChart size={18} />
                    {loading ? 'Génération...' : 'Générer le rapport'}
                </button>
                {report && (
                    <button
                        onClick={exportCSV}
                        className="flex items-center gap-2 px-5 py-2 bg-green-600 hover:bg-green-700
                                   rounded-lg text-sm font-medium transition"
                    >
                        <MdDownload size={18} />
                        Exporter CSV
                    </button>
                )}
            </div>

            {/* Résultats */}
            {report && (
                <div className="space-y-5">
                    {/* Résumé global */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { label: 'Employés suivis',      value: report.summary.employees_tracked  },
                            { label: 'Total jours travaillés', value: report.summary.total_days_worked  },
                            { label: 'Total heures',          value: `${report.summary.total_work_hours}h`  },
                            { label: 'Moy. heures/jour',      value: `${report.summary.avg_work_hours_per_day}h` },
                        ].map(({ label, value }) => (
                            <div key={label}
                                 className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
                                <p className="text-slate-400 text-xs mb-1">{label}</p>
                                <p className="text-2xl font-bold text-white">{value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Détail congés */}
                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { label: 'Congés en attente',  value: report.leaveStats.pending,  color: 'text-orange-400' },
                            { label: 'Congés approuvés',   value: report.leaveStats.approved, color: 'text-green-400'  },
                            { label: 'Congés rejetés',     value: report.leaveStats.rejected, color: 'text-red-400'    },
                        ].map(({ label, value, color }) => (
                            <div key={label}
                                 className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
                                <p className="text-slate-400 text-xs mb-1">{label}</p>
                                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Table employés */}
                    <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-700">
                            <h3 className="font-semibold text-white">Détail par employé</h3>
                        </div>
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-700 text-slate-400 text-left">
                                    <th className="px-4 py-3 font-medium">Employé</th>
                                    <th className="px-4 py-3 font-medium">Poste</th>
                                    <th className="px-4 py-3 font-medium text-right">Jours présents</th>
                                    <th className="px-4 py-3 font-medium text-right">Total heures</th>
                                    <th className="px-4 py-3 font-medium text-right">Moy. heures</th>
                                    <th className="px-4 py-3 font-medium text-right">Jours congé</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report.employees.map((emp) => (
                                    <tr key={emp.id}
                                        className="border-b border-slate-700/50 hover:bg-slate-700/20">
                                        <td className="px-4 py-3 text-white font-medium">
                                            {emp.first_name} {emp.last_name}
                                        </td>
                                        <td className="px-4 py-3 text-slate-400">
                                            {emp.position || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-right text-green-400 font-medium">
                                            {emp.days_present}
                                        </td>
                                        <td className="px-4 py-3 text-right text-white">
                                            {emp.total_hours || 0}h
                                        </td>
                                        <td className="px-4 py-3 text-right text-slate-400">
                                            {emp.avg_hours || 0}h
                                        </td>
                                        <td className="px-4 py-3 text-right text-purple-400">
                                            {emp.leave_days}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}