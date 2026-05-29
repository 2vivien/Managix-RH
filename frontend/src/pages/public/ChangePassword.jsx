import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MdLock, MdVisibility, MdVisibilityOff, MdLockOpen } from 'react-icons/md';

export default function ChangePassword() {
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

            if (res.data?.token) {
                completeFirstLogin(res.data.token);
            } else {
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
        <div className="w-full max-w-md relative">
            {/* Glow decorative behind */}
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-25 transition duration-1000" />

            <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-14 h-14 bg-gradient-to-tr from-emerald-600 to-teal-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg shadow-emerald-500/20">
                        <MdLockOpen size={24} />
                    </div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                        Changement de mot de passe
                    </h1>
                    <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                        Pour des raisons de sécurité, veuillez définir votre mot de passe personnel.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">

                    {/* Mot de passe actuel */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2 font-medium">
                            Mot de passe temporaire
                        </label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                <MdLock size={20} />
                            </span>
                            <input
                                type={showPwd ? 'text' : 'password'}
                                name="currentPassword"
                                value={form.currentPassword}
                                onChange={handleChange}
                                placeholder="Mot de passe reçu par email"
                                className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl
                                           pl-11 pr-12 py-3 text-white placeholder-slate-500
                                           focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPwd(!showPwd)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2
                                           text-slate-500 hover:text-white transition cursor-pointer"
                            >
                                {showPwd ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* Nouveau mot de passe */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2 font-medium">
                            Nouveau mot de passe
                        </label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                <MdLock size={20} />
                            </span>
                            <input
                                type={showPwd ? 'text' : 'password'}
                                name="newPassword"
                                value={form.newPassword}
                                onChange={handleChange}
                                placeholder="Minimum 8 caractères"
                                className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl
                                           pl-11 pr-12 py-3 text-white placeholder-slate-500
                                           focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPwd(!showPwd)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2
                                           text-slate-500 hover:text-white transition cursor-pointer"
                            >
                                {showPwd ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                            </button>
                        </div>

                        {/* Indicateur de force */}
                        {form.newPassword && (
                            <div className="mt-3 flex gap-1.5">
                                {[1, 2, 3, 4].map((level) => (
                                    <div
                                        key={level}
                                        className={`h-1.5 flex-1 rounded-full transition-all ${
                                            form.newPassword.length >= level * 3
                                                ? level <= 1 ? 'bg-red-500/80 shadow-sm shadow-red-500/10'
                                                : level <= 2 ? 'bg-orange-550 shadow-sm shadow-orange-550/10'
                                                : level <= 3 ? 'bg-yellow-500/80 shadow-sm shadow-yellow-500/10'
                                                : 'bg-emerald-500/80 shadow-sm shadow-emerald-500/10'
                                                : 'bg-slate-800'
                                        }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Confirmation */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2 font-medium">
                            Confirmer le mot de passe
                        </label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                <MdLock size={20} />
                            </span>
                            <input
                                type={showPwd ? 'text' : 'password'}
                                name="confirmPassword"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                placeholder="Répétez le mot de passe"
                                className={`w-full bg-slate-950/60 border rounded-xl pl-11 pr-12 py-3
                                            text-white placeholder-slate-500 focus:outline-none transition
                                            ${
                                                form.confirmPassword &&
                                                form.newPassword !== form.confirmPassword
                                                    ? 'border-red-500 focus:ring-1 focus:ring-red-500'
                                                    : 'border-slate-700/60 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                                            }`}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPwd(!showPwd)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2
                                           text-slate-500 hover:text-white transition cursor-pointer"
                            >
                                {showPwd ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                            </button>
                        </div>
                        {form.confirmPassword && form.newPassword !== form.confirmPassword && (
                            <p className="text-red-400 text-xs mt-2 font-medium">
                                Les mots de passe ne correspondent pas.
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || form.newPassword !== form.confirmPassword}
                        className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500
                                   disabled:opacity-50 rounded-xl font-semibold text-white transition duration-200 cursor-pointer shadow-lg shadow-emerald-600/10 mt-2"
                    >
                        {loading ? 'Enregistrement...' : 'Enregistrer mon mot de passe'}
                    </button>
                </form>

                <button
                    onClick={logout}
                    className="w-full mt-6 text-center text-slate-500 hover:text-slate-300
                               text-sm transition font-medium cursor-pointer"
                >
                    Se déconnecter
                </button>
            </div>
        </div>
    );
}