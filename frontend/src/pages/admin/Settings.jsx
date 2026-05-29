import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MdPerson, MdPhone, MdNotifications, MdMarkEmailRead } from 'react-icons/md';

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
        <div className="max-w-4xl mx-auto space-y-8 py-6">
                        {/* Header Title */}
            <div className="flex items-center gap-4 border-b border-slate-800 pb-5">
                <div className="w-12 h-12 bg-slate-900 border border-slate-850 rounded-2xl flex items-center justify-center text-blue-400 shadow-inner">
                    <MdPerson size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Paramètres</h2>
                    <p className="text-slate-400 text-xs mt-0.5">Gérez votre profil administrateur et vos notifications</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                
                {/* Profil Panel */}
                <div className="lg:col-span-2 relative">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/10 to-sky-500/10 rounded-2xl blur opacity-30 pointer-events-none" />
                    
                    <div className="relative bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
                        <div className="flex items-center gap-4 mb-6">
                            {/* Avatar Placeholder */}
                            <div className="w-16 h-16 bg-gradient-to-tr from-blue-500 to-sky-600 rounded-full flex items-center justify-center font-bold text-2xl text-slate-950 shadow-md">
                                {form.first_name ? form.first_name[0] : 'A'}{form.last_name ? form.last_name[0] : ''}
                            </div>
                            <div>
                                <h4 className="font-bold text-lg text-white">
                                    {form.first_name} {form.last_name}
                                </h4>
                                <span className="px-2.5 py-0.5 bg-slate-800 text-slate-400 border border-slate-700/60 rounded-full text-xs font-semibold uppercase tracking-wider">
                                    Administrateur
                                </span>
                            </div>
                        </div>

                        <form onSubmit={handleSave} className="flex flex-col gap-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-2 font-medium">Prénom</label>
                                    <input
                                        type="text"
                                        value={form.first_name}
                                        onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                                        className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl
                                                   px-4 py-3 text-white focus:outline-none
                                                   focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-2 font-medium">Nom</label>
                                    <input
                                        type="text"
                                        value={form.last_name}
                                        onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                                        className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl
                                                   px-4 py-3 text-white focus:outline-none
                                                   focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2 font-medium">Téléphone</label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                        <MdPhone size={18} />
                                    </span>
                                    <input
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                        placeholder="+229 97 00 00 00"
                                        className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl
                                                   pl-11 pr-4 py-3 text-white placeholder-slate-500
                                                   focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full py-3 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500
                                           disabled:opacity-50 rounded-xl font-semibold text-white transition duration-200 cursor-pointer shadow-lg shadow-blue-600/10 mt-2"
                            >
                                {saving ? 'Enregistrement...' : 'Sauvegarder les modifications'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Notifications Panel */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
                    <div className="flex items-center justify-between mb-5 border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-2 text-white font-semibold">
                            <MdNotifications size={20} className="text-slate-400" />
                            <span>Notifications</span>
                        </div>
                        {notifications.some(n => !n.is_read) && (
                            <button
                                onClick={markAllAsRead}
                                className="text-xs text-blue-400 hover:text-blue-300 hover:underline transition flex items-center gap-1 cursor-pointer"
                            >
                                <MdMarkEmailRead size={14} /> Tout lire
                            </button>
                        )}
                    </div>

                    {loadingNotif ? (
                        <div className="flex justify-center py-12">
                            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent
                                            rounded-full animate-spin" />
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="text-center py-12 text-slate-500 text-sm">
                            Aucune notification à afficher.
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
                            {notifications.map((notif) => (
                                <div
                                    key={notif.id}
                                    onClick={() => !notif.is_read && markAsRead(notif.id)}
                                    className={`flex items-start gap-3 p-3.5 rounded-xl cursor-pointer
                                                transition border border-transparent ${notif.is_read
                                                    ? 'bg-slate-950/20 border-slate-900/20 opacity-50'
                                                    : 'bg-slate-950/60 border-slate-850 hover:border-slate-700'
                                                }`}
                                >
                                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                        notif.is_read ? 'bg-slate-600' : 'bg-blue-400 animate-pulse'
                                    }`} />
                                    <div className="flex-1 space-y-1">
                                        <p className="text-xs text-slate-300 leading-normal font-medium">{notif.message}</p>
                                        <span className="text-[10px] text-slate-500 block">
                                            {new Date(notif.created_at).toLocaleDateString('fr-FR', {
                                                day: '2-digit', month: 'short',
                                                hour: '2-digit', minute: '2-digit'
                                            })}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}