import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function EmployeeAttendance() {
    const [history, setHistory]   = useState([]);
    const [loading, setLoading]   = useState(true);
    const [filters, setFilters]   = useState({ from: '', to: '' });

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filters.from) params.from = filters.from;
            if (filters.to)   params.to   = filters.to;
            const res = await api.get('/attendance/me/history', { params });
            setHistory(res.data.history);
        } catch (err) {
            toast.error('Erreur lors du chargement.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchHistory(); }, []);

    const formatTime = (dt) => dt
        ? new Date(dt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
        : '—';

    const totalHours = history.reduce((sum, r) => sum + (r.work_hours || 0), 0);

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-white">Mes Présences</h2>
                <p className="text-slate-400 text-sm mt-1">
                    Historique de vos pointages
                </p>
            </div>

            {/* Filtres */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4
                            flex flex-wrap gap-4 items-end">
                <div>
                    <label className="block text-xs text-slate-400 mb-1">Du</label>
                    <input
                        type="date"
                        value={filters.from}
                        onChange={(e) => setFilters({ ...filters, from: e.target.value })}
                        className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2
                                   text-white text-sm focus:outline-none focus:border-green-500"
                    />
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-1">Au</label>
                    <input
                        type="date"
                        value={filters.to}
                        onChange={(e) => setFilters({ ...filters, to: e.target.value })}
                        className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2
                                   text-white text-sm focus:outline-none focus:border-green-500"
                    />
                </div>
                <button
                    onClick={fetchHistory}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg
                               text-sm font-medium transition"
                >
                    Filtrer
                </button>
                <button
                    onClick={() => { setFilters({ from: '', to: '' }); fetchHistory(); }}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg
                               text-sm transition"
                >
                    Réinitialiser
                </button>
                {history.length > 0 && (
                    <span className="text-slate-400 text-sm ml-auto">
                        Total : <span className="text-green-400 font-bold">
                            {totalHours.toFixed(1)}h
                        </span>
                    </span>
                )}
            </div>

            {/* Table */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-40">
                        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent
                                        rounded-full animate-spin" />
                    </div>
                ) : history.length === 0 ? (
                    <div className="text-center text-slate-500 py-16">
                        Aucun pointage trouvé.
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-400 text-left">
                                <th className="px-4 py-3 font-medium">Date</th>
                                <th className="px-4 py-3 font-medium">Arrivée</th>
                                <th className="px-4 py-3 font-medium">Pause</th>
                                <th className="px-4 py-3 font-medium">Départ</th>
                                <th className="px-4 py-3 font-medium text-right">Heures</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map((record) => (
                                <tr key={record.id}
                                    className="border-b border-slate-700/50 hover:bg-slate-700/20">
                                    <td className="px-4 py-3 text-slate-300">
                                        {new Date(record.date).toLocaleDateString('fr-FR', {
                                            weekday: 'short', day: '2-digit', month: 'short'
                                        })}
                                    </td>
                                    <td className="px-4 py-3 text-green-400">
                                        {formatTime(record.arrival_time)}
                                    </td>
                                    <td className="px-4 py-3 text-orange-400">
                                        {record.break_start_time
                                            ? `${formatTime(record.break_start_time)} → ${formatTime(record.break_end_time)}`
                                            : '—'
                                        }
                                    </td>
                                    <td className="px-4 py-3 text-red-400">
                                        {formatTime(record.departure_time)}
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium text-white">
                                        {record.work_hours ? `${record.work_hours}h` : '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}