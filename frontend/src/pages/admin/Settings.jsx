import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function AdminSettings() {
    const { user, updateUser }          = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loadingNotif, setLoadingNotif]   = useState(true);
    const [saving, setSaving]               = useState(false);
    const [form, setForm]                   = useState({
        first_name: user?.firstName || '',
        last_name : user?.lastName  || '',
        phone     : ''
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [profileRes, notifRes] = await Promise.all([
                    api.get('/profile'),
                    api.get('/notifications')
                ]);
                setForm({
                    first_name: profileRes.data.profile.first_name,
                    last_name : profileRes.data.profile.last_name,
                    phone     : profileRes.data.profile.phone || ''
                });
                setNotifications(notifRes.data.notifications);
            } catch (err) {
                toast.error('Erreur de chargement.');
            } finally {
                setLoadingNotif(false);
            }
        };
        fetchData();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await api.put('/profile', form);
            updateUser({
                firstName: res.data.profile.first_name,
                lastName : res.data.profile.last_name
            });
            toast.success('Profil mis à jour.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur.');
        } finally {
            setSaving(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n =>
                n.id === id ? { ...n, is_read: 1 } : n
            ));
        } catch (_) {}
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications(notifications.map(n => ({ ...n, is_read: 1 })));
            toast.success('Toutes les notifications marquées comme lues.');
        } catch (_) {}
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-white">Paramètres</h2>
                <p className="text-slate-400 text-sm mt-1">
                    Gérez votre profil et vos notifications
                </p>
            </div>

            {/* Profil admin */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
                <h3 className="font-semibold text-white mb-4">Mon Profil</h3>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">Prénom</label>
                            <input
                                type="text"
                                value={form.first_name}
                                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white focus:outline-none
                                           focus:border-blue-500 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">Nom</label>
                            <input
                                type="text"
                                value={form.last_name}
                                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white focus:outline-none
                                           focus:border-blue-500 transition"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">Téléphone</label>
                        <input
                            type="tel"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            placeholder="+229 97 00 00 00"
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                       px-4 py-2.5 text-white placeholder-slate-500
                                       focus:outline-none focus:border-blue-500 transition"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700
                                   disabled:opacity-50 rounded-lg font-medium transition"
                    >
                        {saving ? 'Enregistrement...' : 'Sauvegarder'}
                    </button>
                </form>
            </div>

            {/* Notifications */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-white">Notifications</h3>
                    {notifications.some(n => !n.is_read) && (
                        <button
                            onClick={markAllAsRead}
                            className="text-xs text-blue-400 hover:underline"
                        >
                            Tout marquer comme lu
                        </button>
                    )}
                </div>

                {loadingNotif ? (
                    <div className="flex justify-center py-8">
                        <div className="w-6 h-6 border-4 border-blue-500 border-t-transparent
                                        rounded-full animate-spin" />
                    </div>
                ) : notifications.length === 0 ? (
                    <p className="text-slate-500 text-sm">Aucune notification.</p>
                ) : (
                    <div className="flex flex-col gap-2">
                        {notifications.map((notif) => (
                            <div
                                key={notif.id}
                                onClick={() => !notif.is_read && markAsRead(notif.id)}
                                className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer
                                            transition ${notif.is_read
                                                ? 'bg-slate-900/50 opacity-60'
                                                : 'bg-slate-700/50 hover:bg-slate-700'
                                            }`}
                            >
                                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                    notif.is_read ? 'bg-slate-600' : 'bg-blue-400'
                                }`} />
                                <div className="flex-1">
                                    <p className="text-sm text-slate-300">{notif.message}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {new Date(notif.created_at).toLocaleDateString('fr-FR', {
                                            day: '2-digit', month: 'short',
                                            hour: '2-digit', minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}