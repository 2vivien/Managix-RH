import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function LoginAdmin() {
    const { loginAdmin }       = useAuth();
    const navigate             = useNavigate();
    const [step, setStep]      = useState(1); // 1 = email, 2 = OTP
    const [email, setEmail]    = useState('');
    const [otp, setOtp]        = useState('');
    const [loading, setLoading] = useState(false);

    // ── Étape 1 : demander l'OTP ──────────────────────────────
    const handleRequestOTP = async (e) => {
        e.preventDefault();
        console.log('API URL:', api.defaults.baseURL); // ← ajoute cette ligne
        console.log('Email:', email);
        if (!email) return toast.error('Email requis.');
        setLoading(true);
        try {
            await api.post('/auth/admin/request-otp', { email });
            toast.success('Code OTP envoyé à votre adresse email.');
            setStep(2);
        } catch (err) {
            console.error('ERREUR COMPLÈTE:', err);
            console.error('Status:', err.response?.status);
            console.error('Data:', err.response?.data);
            console.error('Message:', err.message);
            toast.error(err.response?.data?.message || 'Erreur lors de l\'envoi.');
        } finally {
             setLoading(false);
        }
    };

    // ── Étape 2 : vérifier l'OTP ──────────────────────────────
    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        if (!otp) return toast.error('Code OTP requis.');
        setLoading(true);
        try {
            const res = await api.post('/auth/admin/verify-otp', { email, code: otp });
            loginAdmin(res.data.user, res.data.token);
            toast.success('Connexion réussie !');
            navigate('/admin/dashboard', { replace: true });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Code invalide ou expiré.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md">
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-8">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center
                                    justify-center text-xl font-bold mx-auto mb-4">
                        M
                    </div>
                    <h1 className="text-2xl font-bold">Espace Administrateur</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        {step === 1
                            ? 'Entrez votre email pour recevoir un code OTP'
                            : `Code envoyé à ${email}`
                        }
                    </p>
                </div>

                {/* Étape 1 — Email */}
                {step === 1 && (
                    <form onSubmit={handleRequestOTP} className="flex flex-col gap-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">
                                Adresse email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@entreprise.com"
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white placeholder-slate-500
                                           focus:outline-none focus:border-blue-500 transition"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700
                                       disabled:opacity-50 rounded-lg font-medium transition"
                        >
                            {loading ? 'Envoi en cours...' : 'Recevoir le code OTP'}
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
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700
                                       disabled:opacity-50 rounded-lg font-medium transition"
                        >
                            {loading ? 'Vérification...' : 'Se connecter'}
                        </button>
                        <button
                            type="button"
                            onClick={() => { setStep(1); setOtp(''); }}
                            className="text-slate-400 hover:text-white text-sm transition text-center"
                        >
                            ← Changer l'email
                        </button>
                    </form>
                )}

                <p className="mt-6 text-center text-slate-500 text-sm">
                    Employé ?{' '}
                    <Link to="/login" className="text-blue-400 hover:underline">
                        Connexion employé
                    </Link>
                </p>
            </div>
        </div>
    );
}