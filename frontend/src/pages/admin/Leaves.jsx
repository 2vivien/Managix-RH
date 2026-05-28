import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MdCheckCircle, MdCancel, MdRefresh } from 'react-icons/md';

export default function AdminLeaves() {
    const [leaves, setLeaves]   = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter]   = useState('pending');
    const [actionId, setActionId] = useState(null);

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const res = await api.get('/leaves', {
                params: filter ? { status: filter } : {}
            });
            setLeaves(res.data.leaves);
        } catch (err) {
            toast.error('Erreur de chargement.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchLeaves(); }, [filter]);

    const handleAction = async (id, action) => {
        setActionId(id);
        try {
            const res = await api.post(`/leaves/${id}/${action}`);
            toast.success(res.data.message);
            fetchLeaves();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur.');
        } finally {
            setActionId(null);
        }
    };

    const statusBadge = (status) => {
        const map = {
            approved: 'bg-green-600/20 text-green-400',
            rejected : 'bg-red-600/20 text-red-400',
            pending  : 'bg-orange-600/20 text-orange-400'
        };
        const labels = {
            approved: 'Approuvé',
            rejected : 'Rejeté',
            pending  : 'En attente'
        };
        return (
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status]}`}>
                {labels[status]}
            </span>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white">Congés</h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Gérez les demandes de congé des employés
                    </p>
                </div>
                <button
                    onClick={fetchLeaves}
                    className="p-2 text-slate-400 hover:text-white
                               hover:bg-slate-800 rounded-lg transition"
                >
                    <MdRefresh size={20} />
                </button>
            </div>

            {/* Filtres */}
            <div className="flex gap-2">
                {['pending', 'approved', 'rejected', ''].map((s) => (
                    <button
                        key={s}
                        onClick={() => setFilter(s)}
                        className={`px-4 py-1.5 rounded-lg text-sm transition ${
                            filter === s
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                    >
                        {s === 'pending'  ? 'En attente' :
                         s === 'approved' ? 'Approuvés' :
                         s === 'rejected' ? 'Rejetés' : 'Tous'}
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-40">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent
                                        rounded-full animate-spin" />
                    </div>
                ) : leaves.length === 0 ? (
                    <div className="text-center text-slate-500 py-16">
                        Aucune demande de congé.
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-400 text-left">
                                <th className="px-4 py-3 font-medium">Employé</th>
                                <th className="px-4 py-3 font-medium">Période</th>
                                <th className="px-4 py-3 font-medium">Durée</th>
                                <th className="px-4 py-3 font-medium">Motif</th>
                                <th className="px-4 py-3 font-medium">Statut</th>
                                <th className="px-4 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leaves.map((leave) => (
                                <tr key={leave.id}
                                    className="border-b border-slate-700/50 hover:bg-slate-700/20">
                                    <td className="px-4 py-3 text-white font-medium">
                                        {leave.first_name} {leave.last_name}
                                        <p className="text-slate-500 text-xs font-normal">
                                            {leave.position}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">
                                        {new Date(leave.start_date).toLocaleDateString('fr-FR')}
                                        {' → '}
                                        {new Date(leave.end_date).toLocaleDateString('fr-FR')}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">
                                        {leave.nb_days}j
                                    </td>
                                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate">
                                        {leave.reason || '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        {statusBadge(leave.status)}
                                    </td>
                                    <td className="px-4 py-3">
                                        {leave.status === 'pending' && (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleAction(leave.id, 'approve')}
                                                    disabled={actionId === leave.id}
                                                    className="flex items-center gap-1 px-3 py-1
                                                               bg-green-600/20 text-green-400
                                                               hover:bg-green-600 hover:text-white
                                                               rounded-lg text-xs transition disabled:opacity-50"
                                                >
                                                    <MdCheckCircle size={14} />
                                                    Approuver
                                                </button>
                                                <button
                                                    onClick={() => handleAction(leave.id, 'reject')}
                                                    disabled={actionId === leave.id}
                                                    className="flex items-center gap-1 px-3 py-1
                                                               bg-red-600/20 text-red-400
                                                               hover:bg-red-600 hover:text-white
                                                               rounded-lg text-xs transition disabled:opacity-50"
                                                >
                                                    <MdCancel size={14} />
                                                    Rejeter
                                                </button>
                                            </div>
                                        )}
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