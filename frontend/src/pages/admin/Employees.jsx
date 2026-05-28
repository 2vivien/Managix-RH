import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MdEdit, MdDelete, MdRefresh, MdSearch } from 'react-icons/md';

export default function AdminEmployees() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading]     = useState(true);
    const [search, setSearch]       = useState('');
    const [editId, setEditId]       = useState(null);
    const [editForm, setEditForm]   = useState({});
    const [saving, setSaving]       = useState(false);

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const res = await api.get('/employees');
            setEmployees(res.data.employees);
        } catch (err) {
            toast.error('Erreur de chargement.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchEmployees(); }, []);

    const handleEdit = (emp) => {
        setEditId(emp.id);
        setEditForm({
            first_name: emp.first_name,
            last_name : emp.last_name,
            phone     : emp.phone || '',
            position  : emp.position || ''
        });
    };

    const handleSave = async (id) => {
        setSaving(true);
        try {
            await api.put(`/employees/${id}`, editForm);
            toast.success('Employé mis à jour.');
            setEditId(null);
            fetchEmployees();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!confirm(`Supprimer ${name} ?`)) return;
        try {
            await api.delete(`/employees/${id}`);
            toast.success(`${name} supprimé.`);
            fetchEmployees();
        } catch (err) {
            toast.error('Erreur lors de la suppression.');
        }
    };

    const presenceBadge = (status) => {
        const map = {
            present  : 'bg-green-600/20 text-green-400',
            absent   : 'bg-red-600/20 text-red-400',
            en_conge : 'bg-purple-600/20 text-purple-400'
        };
        const labels = {
            present  : '● Présent',
            absent   : '● Absent',
            en_conge : '● En congé'
        };
        return (
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status]}`}>
                {labels[status]}
            </span>
        );
    };

    const filtered = employees.filter((e) =>
        `${e.first_name} ${e.last_name} ${e.email} ${e.position}`
            .toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white">Employés</h2>
                    <p className="text-slate-400 text-sm mt-1">
                        {employees.length} employé{employees.length > 1 ? 's' : ''} actif{employees.length > 1 ? 's' : ''}
                    </p>
                </div>
                <button
                    onClick={fetchEmployees}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800
                               rounded-lg transition"
                >
                    <MdRefresh size={20} />
                </button>
            </div>

            {/* Recherche */}
            <div className="relative">
                <MdSearch size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher par nom, email, poste..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl
                               pl-10 pr-4 py-2.5 text-white placeholder-slate-500
                               focus:outline-none focus:border-blue-500 transition"
                />
            </div>

            {/* Table */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-40">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent
                                        rounded-full animate-spin" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center text-slate-500 py-16">
                        Aucun employé trouvé.
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-400 text-left">
                                <th className="px-4 py-3 font-medium">Nom</th>
                                <th className="px-4 py-3 font-medium">Email</th>
                                <th className="px-4 py-3 font-medium">Poste</th>
                                <th className="px-4 py-3 font-medium">Présence</th>
                                <th className="px-4 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((emp) => (
                                <tr key={emp.id}
                                    className="border-b border-slate-700/50 hover:bg-slate-700/20">
                                    {editId === emp.id ? (
                                        <>
                                            <td className="px-4 py-2" colSpan={3}>
                                                <div className="flex gap-2">
                                                    <input
                                                        value={editForm.first_name}
                                                        onChange={(e) => setEditForm({
                                                            ...editForm, first_name: e.target.value
                                                        })}
                                                        className="bg-slate-900 border border-slate-600
                                                                   rounded px-3 py-1.5 text-white w-full
                                                                   focus:outline-none focus:border-blue-500"
                                                        placeholder="Prénom"
                                                    />
                                                    <input
                                                        value={editForm.last_name}
                                                        onChange={(e) => setEditForm({
                                                            ...editForm, last_name: e.target.value
                                                        })}
                                                        className="bg-slate-900 border border-slate-600
                                                                   rounded px-3 py-1.5 text-white w-full
                                                                   focus:outline-none focus:border-blue-500"
                                                        placeholder="Nom"
                                                    />
                                                    <input
                                                        value={editForm.position}
                                                        onChange={(e) => setEditForm({
                                                            ...editForm, position: e.target.value
                                                        })}
                                                        className="bg-slate-900 border border-slate-600
                                                                   rounded px-3 py-1.5 text-white w-full
                                                                   focus:outline-none focus:border-blue-500"
                                                        placeholder="Poste"
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-4 py-2">
                                                {presenceBadge(emp.presence_status)}
                                            </td>
                                            <td className="px-4 py-2">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleSave(emp.id)}
                                                        disabled={saving}
                                                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700
                                                                   rounded text-xs disabled:opacity-50 transition"
                                                    >
                                                        {saving ? '...' : 'Sauvegarder'}
                                                    </button>
                                                    <button
                                                        onClick={() => setEditId(null)}
                                                        className="px-3 py-1 bg-slate-700 hover:bg-slate-600
                                                                   rounded text-xs transition"
                                                    >
                                                        Annuler
                                                    </button>
                                                </div>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="px-4 py-3 text-white font-medium">
                                                {emp.first_name} {emp.last_name}
                                            </td>
                                            <td className="px-4 py-3 text-slate-400">{emp.email}</td>
                                            <td className="px-4 py-3 text-slate-400">
                                                {emp.position || '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                {presenceBadge(emp.presence_status)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleEdit(emp)}
                                                        className="p-1.5 text-slate-400 hover:text-blue-400
                                                                   hover:bg-slate-700 rounded transition"
                                                    >
                                                        <MdEdit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(
                                                            emp.id,
                                                            `${emp.first_name} ${emp.last_name}`
                                                        )}
                                                        className="p-1.5 text-slate-400 hover:text-red-400
                                                                   hover:bg-slate-700 rounded transition"
                                                    >
                                                        <MdDelete size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}