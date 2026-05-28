import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MdCheckCircle, MdCancel, MdRefresh } from 'react-icons/md';

export default function AdminRegistrations() {
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading]             = useState(true);
    const [filter, setFilter]               = useState('pending');
    const [actionId, setActionId]           = useState(null);

    const fetchRegistrations = async () => {
        setLoading(true);
        try {
            const res = await api.get('/registrations', {
                params: filter ? { status: filter } : {}
            });
            setRegistrations(res.data.registrations);
        } catch (err) {
            toast.error('Erreur de chargement.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchRegistrations(); }, [filter]);

    const handleAction = async (id, action) => {
        setActionId(id);
        try {
            const res = await api.post(`/registrations/${id}/${action}`);
            toast.success(res.data.message);
            fetchRegistrations();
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
                    <h2 className="text-2xl font-bold text-white">Inscriptions</h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Gérez les demandes d'inscription des employés
                    </p>
                </div>
                <button
                    onClick={fetchRegistrations}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800
                               rounded-lg transition"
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
                ) : registrations.length === 0 ? (
                    <div className="text-center text-slate-500 py-16">
                        Aucune inscription trouvée.
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-400 text-left">
                                <th className="px-4 py-3 font-medium">Nom</th>
                                <th className="px-4 py-3 font-medium">Email</th>
                                <th className="px-4 py-3 font-medium">Poste</th>
                                <th className="px-4 py-3 font-medium">Date</th>
                                <th className="px-4 py-3 font-medium">Statut</th>
                                <th className="px-4 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {registrations.map((reg) => (
                                <tr key={reg.id}
                                    className="border-b border-slate-700/50 hover:bg-slate-700/20">
                                    <td className="px-4 py-3 text-white font-medium">
                                        {reg.first_name} {reg.last_name}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">{reg.email}</td>
                                    <td className="px-4 py-3 text-slate-400">
                                        {reg.position || '—'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">
                                        {new Date(reg.created_at).toLocaleDateString('fr-FR')}
                                    </td>
                                    <td className="px-4 py-3">{statusBadge(reg.status)}</td>
                                    <td className="px-4 py-3">
                                        {reg.status === 'pending' && (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleAction(reg.id, 'approve')}
                                                    disabled={actionId === reg.id}
                                                    className="flex items-center gap-1 px-3 py-1
                                                               bg-green-600/20 text-green-400 hover:bg-green-600
                                                               hover:text-white rounded-lg text-xs transition
                                                               disabled:opacity-50"
                                                >
                                                    <MdCheckCircle size={14} />
                                                    Approuver
                                                </button>
                                                <button
                                                    onClick={() => handleAction(reg.id, 'reject')}
                                                    disabled={actionId === reg.id}
                                                    className="flex items-center gap-1 px-3 py-1
                                                               bg-red-600/20 text-red-400 hover:bg-red-600
                                                               hover:text-white rounded-lg text-xs transition
                                                               disabled:opacity-50"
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