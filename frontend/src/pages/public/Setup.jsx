import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function Setup() {
    const { loginAdmin }        = useAuth();
    const navigate              = useNavigate();
    const [step, setStep]       = useState(1); // 1 = formulaire, 2 = OTP
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [otp, setOtp]         = useState('');
    const [form, setForm]       = useState({
        first_name: '',
        last_name : '',
        email     : ''
    });

    // Rediriger si un admin existe déjà
    useEffect(() => {
        const checkAdmin = async () => {
            try {
                const res = await api.get('/auth/admin/exists');
                if (res.data.exists) {
                    toast('Un administrateur existe déjà.', { icon: 'ℹ️' });
                    navigate('/login/admin', { replace: true });
                }
            } catch (_) {}
            finally { setLoading(false); }
        };
        checkAdmin();
    }, []);

    // Étape 1 — Créer l'admin et envoyer OTP
    const handleSetup = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/auth/admin/setup', form);
            toast.success('Compte créé ! Code OTP envoyé à votre email.');
            setStep(2);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors de la création.');
        } finally {
            setSubmitting(false);
        }
    };

    // Étape 2 — Vérifier OTP et connecter
    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await api.post('/auth/admin/verify-otp', {
                email: form.email,
                code : otp
            });
            loginAdmin(res.data.user, res.data.token);
            toast.success('Bienvenue sur Managix RH ! 🎉');
            navigate('/admin/dashboard', { replace: true });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Code invalide ou expiré.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-900">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent
                                rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full max-w-md">
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-8">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center
                                    justify-center text-xl font-bold mx-auto mb-4">
                        M
                    </div>
                    <h1 className="text-2xl font-bold">
                        {step === 1 ? 'Premier démarrage' : 'Vérification OTP'}
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        {step === 1
                            ? 'Créez votre compte administrateur'
                            : `Code envoyé à ${form.email}`
                        }
                    </p>

                    {/* Indicateur d'étapes */}
                    <div className="flex items-center justify-center gap-2 mt-4">
                        <div className={`w-2 h-2 rounded-full ${
                            step >= 1 ? 'bg-blue-500' : 'bg-slate-600'
                        }`} />
                        <div className="w-8 h-px bg-slate-600" />
                        <div className={`w-2 h-2 rounded-full ${
                            step >= 2 ? 'bg-blue-500' : 'bg-slate-600'
                        }`} />
                    </div>
                </div>

                {/* Étape 1 — Formulaire */}
                {step === 1 && (
                    <form onSubmit={handleSetup} className="flex flex-col gap-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">
                                    Prénom *
                                </label>
                                <input
                                    type="text"
                                    value={form.first_name}
                                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                                    placeholder="Jean"
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                               px-4 py-2.5 text-white placeholder-slate-500
                                               focus:outline-none focus:border-blue-500 transition"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">
                                    Nom *
                                </label>
                                <input
                                    type="text"
                                    value={form.last_name}
                                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                                    placeholder="Dupont"
                                    className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                               px-4 py-2.5 text-white placeholder-slate-500
                                               focus:outline-none focus:border-blue-500 transition"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">
                                Adresse email *
                            </label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                placeholder="admin@entreprise.com"
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white placeholder-slate-500
                                           focus:outline-none focus:border-blue-500 transition"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700
                                       disabled:opacity-50 rounded-lg font-medium transition mt-1"
                        >
                            {submitting ? 'Création en cours...' : 'Créer mon compte & recevoir le code'}
                        </button>
                    </form>
                )}

                {/* Étape 2 — OTP */}
                {step === 2 && (
                    <form onSubmit={handleVerifyOTP} className="flex flex-col gap-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">
                                Code OTP (6 chiffres)
                            </label>
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="123456"
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white placeholder-slate-500 text-center
                                           text-2xl tracking-[0.5em] focus:outline-none
                                           focus:border-blue-500 transition"
                                maxLength={6}
                                autoFocus
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting || otp.length !== 6}
                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700
                                       disabled:opacity-50 rounded-lg font-medium transition"
                        >
                            {submitting ? 'Vérification...' : 'Accéder au dashboard'}
                        </button>

                        <button
                            type="button"
                            onClick={() => { setStep(1); setOtp(''); }}
                            className="text-slate-400 hover:text-white text-sm transition text-center"
                        >
                            ← Modifier mes informations
                        </button>
                    </form>
                )}

                <p className="mt-6 text-center text-slate-500 text-sm">
                    Déjà un compte admin ?{' '}
                    <Link to="/login/admin" className="text-blue-400 hover:underline">
                        Se connecter
                    </Link>
                </p>
            </div>
        </div>
    );
}