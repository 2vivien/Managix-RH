import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ChangePassword() {
    // 🔥 on récupère completeFirstLogin depuis le contexte
    const { logout, completeFirstLogin } = useAuth();
    const navigate                       = useNavigate();
    const [loading, setLoading]          = useState(false);
    const [showPwd, setShowPwd]         = useState(false);
    const [form, setForm]               = useState({
        currentPassword: '',
        newPassword    : '',
        confirmPassword: ''
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.newPassword.length < 8) {
            return toast.error('Le nouveau mot de passe doit contenir au moins 8 caractères.');
        }

        if (form.newPassword !== form.confirmPassword) {
            return toast.error('Les mots de passe ne correspondent pas.');
        }

        setLoading(true);
        try {
            const res = await api.post('/auth/change-password', {
                currentPassword: form.currentPassword,
                newPassword    : form.newPassword,
            });

            // 🔥 On met à jour le token + isFirstLogin=false dans le contexte
            if (res.data?.token) {
                completeFirstLogin(res.data.token);
            } else {
                // au minimum, on force isFirstLogin à false côté front
                completeFirstLogin();
            }

            toast.success('Mot de passe changé avec succès !');
            navigate('/employee/dashboard', { replace: true });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors du changement.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md">
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-8">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center
                                    justify-center text-2xl mx-auto mb-4">
                        🔐
                    </div>
                    <h1 className="text-2xl font-bold">Changement de mot de passe</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Pour des raisons de sécurité, veuillez définir votre mot de passe personnel.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                    {/* Mot de passe actuel */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">
                            Mot de passe temporaire
                        </label>
                        <input
                            type={showPwd ? 'text' : 'password'}
                            name="currentPassword"
                            value={form.currentPassword}
                            onChange={handleChange}
                            placeholder="Mot de passe reçu par email"
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                       px-4 py-2.5 text-white placeholder-slate-500
                                       focus:outline-none focus:border-orange-500 transition"
                            required
                        />
                    </div>

                    {/* Nouveau mot de passe */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">
                            Nouveau mot de passe
                        </label>
                        <div className="relative">
                            <input
                                type={showPwd ? 'text' : 'password'}
                                name="newPassword"
                                value={form.newPassword}
                                onChange={handleChange}
                                placeholder="Minimum 8 caractères"
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white placeholder-slate-500 pr-12
                                           focus:outline-none focus:border-orange-500 transition"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPwd(!showPwd)}
                                className="absolute right-3 top-1/2 -translate-y-1/2
                                           text-slate-400 hover:text-white text-xs transition"
                            >
                                {showPwd ? 'Masquer' : 'Voir'}
                            </button>
                        </div>

                        {/* Indicateur de force */}
                        {form.newPassword && (
                            <div className="mt-2 flex gap-1">
                                {[1, 2, 3, 4].map((level) => (
                                    <div
                                        key={level}
                                        className={`h-1 flex-1 rounded-full transition-all ${
                                            form.newPassword.length >= level * 3
                                                ? level <= 1 ? 'bg-red-500'
                                                : level <= 2 ? 'bg-orange-500'
                                                : level <= 3 ? 'bg-yellow-500'
                                                : 'bg-green-500'
                                                : 'bg-slate-700'
                                        }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Confirmation */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">
                            Confirmer le mot de passe
                        </label>
                        <input
                            type={showPwd ? 'text' : 'password'}
                            name="confirmPassword"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            placeholder="Répétez le nouveau mot de passe"
                            className={`w-full bg-slate-900 border rounded-lg px-4 py-2.5
                                        text-white placeholder-slate-500 focus:outline-none transition
                                        ${
                                            form.confirmPassword &&
                                            form.newPassword !== form.confirmPassword
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-slate-600 focus:border-orange-500'
                                        }`}
                            required
                        />
                        {form.confirmPassword && form.newPassword !== form.confirmPassword && (
                            <p className="text-red-400 text-xs mt-1">
                                Les mots de passe ne correspondent pas.
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || form.newPassword !== form.confirmPassword}
                        className="w-full py-2.5 bg-orange-500 hover:bg-orange-600
                                   disabled:opacity-50 rounded-lg font-medium transition mt-1"
                    >
                        {loading ? 'Enregistrement...' : 'Enregistrer mon mot de passe'}
                    </button>
                </form>

                <button
                    onClick={logout}
                    className="w-full mt-4 text-center text-slate-500 hover:text-white
                               text-sm transition"
                >
                    Se déconnecter
                </button>
            </div>
        </div>
    );
}