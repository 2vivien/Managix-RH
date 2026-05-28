import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function EmployeeLeaves() {
    const [leaves, setLeaves]     = useState([]);
    const [loading, setLoading]   = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm]         = useState({
        start_date: '', end_date: '', reason: ''
    });

    const fetchLeaves = async () => {
        try {
            const res = await api.get('/leaves/me');
            setLeaves(res.data.leaves);
        } catch (err) {
            toast.error('Erreur lors du chargement.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchLeaves(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/leaves', form);
            toast.success('Demande soumise avec succès.');
            setForm({ start_date: '', end_date: '', reason: '' });
            setShowForm(false);
            fetchLeaves();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors de la soumission.');
        } finally {
            setSubmitting(false);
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
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white">Mes Congés</h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Gérez vos demandes de congé
                    </p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700
                               rounded-lg text-sm font-medium transition"
                >
                    {showForm ? 'Annuler' : '+ Nouvelle demande'}
                </button>
            </div>

            {/* Formulaire */}
            {showForm && (
                <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
                    <h3 className="font-semibold text-white mb-4">Nouvelle demande de congé</h3>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">
                                    Date de début *
                                </label>
                                <input
                                    type="date"
                                    value={form.start_date}
                                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                               px-4 py-2.5 text-white focus:outline-none
                                               focus:border-green-500 transition"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">
                                    Date de fin *
                                </label>
                                <input
                                    type="date"
                                    value={form.end_date}
                                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                                    min={form.start_date || new Date().toISOString().split('T')[0]}
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                               px-4 py-2.5 text-white focus:outline-none
                                               focus:border-green-500 transition"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">
                                Motif <span className="text-slate-600">(optionnel)</span>
                            </label>
                            <textarea
                                value={form.reason}
                                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                                placeholder="Raison de votre demande..."
                                rows={3}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white placeholder-slate-500
                                           focus:outline-none focus:border-green-500 transition resize-none"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-2.5 bg-green-600 hover:bg-green-700
                                       disabled:opacity-50 rounded-lg font-medium transition"
                        >
                            {submitting ? 'Envoi en cours...' : 'Soumettre la demande'}
                        </button>
                    </form>
                </div>
            )}

            {/* Liste des congés */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-40">
                        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent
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
                                <th className="px-4 py-3 font-medium">Période</th>
                                <th className="px-4 py-3 font-medium">Durée</th>
                                <th className="px-4 py-3 font-medium">Motif</th>
                                <th className="px-4 py-3 font-medium">Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leaves.map((leave) => (
                                <tr key={leave.id}
                                    className="border-b border-slate-700/50 hover:bg-slate-700/20">
                                    <td className="px-4 py-3 text-slate-300">
                                        {new Date(leave.start_date).toLocaleDateString('fr-FR')}
                                        {' → '}
                                        {new Date(leave.end_date).toLocaleDateString('fr-FR')}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">
                                        {leave.nb_days} jour{leave.nb_days > 1 ? 's' : ''}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate">
                                        {leave.reason || '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        {statusBadge(leave.status)}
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