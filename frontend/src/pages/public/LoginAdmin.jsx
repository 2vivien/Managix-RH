import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MdAdminPanelSettings, MdEmail, MdVpnKey, MdArrowBack } from 'react-icons/md';

export default function LoginAdmin() {
    const { loginAdmin }       = useAuth();
    const navigate             = useNavigate();
    const [step, setStep]      = useState(1); // 1 = email, 2 = OTP
    const [email, setEmail]    = useState('');
    const [otp, setOtp]        = useState('');
    const [loading, setLoading] = useState(false);

    const handleRequestOTP = async (e) => {
        e.preventDefault();
        if (!email) return toast.error('Email requis.');
        setLoading(true);
        try {
            await api.post('/auth/admin/request-otp', { email });
            toast.success('Code OTP envoyé à votre adresse e-mail.');
            setStep(2);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors de l\'envoi.');
        } finally {
             setLoading(false);
        }
    };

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
        <div className="w-full max-w-md relative">
            {/* Glow decorative behind */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-sky-500 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
            
            <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-sky-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg shadow-blue-500/20">
                        <MdAdminPanelSettings size={28} />
                    </div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                        Espace Administrateur
                    </h1>
                    <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
                        {step === 1
                            ? 'Entrez votre e-mail pour recevoir un code OTP'
                            : `Code de validation envoyé à ${email}`
                        }
                    </p>
                </div>

                {/* Étape 1 — Email */}
                {step === 1 && (
                    <form onSubmit={handleRequestOTP} className="flex flex-col gap-5">
                        <div>
                            <label className="block text-sm text-slate-400 mb-2 font-medium">
                                Adresse e-mail
                            </label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                    <MdEmail size={20} />
                                </span>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@entreprise.com"
                                    className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl
                                               pl-11 pr-4 py-3 text-white placeholder-slate-500
                                               focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                    required
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500
                                       disabled:opacity-50 rounded-xl font-semibold text-white transition duration-200 cursor-pointer shadow-lg shadow-blue-600/10"
                        >
                            {loading ? 'Envoi en cours...' : 'Recevoir le code OTP'}
                        </button>
                    </form>
                )}

                {/* Étape 2 — OTP */}
                {step === 2 && (
                    <form onSubmit={handleVerifyOTP} className="flex flex-col gap-5">
                        <div>
                            <label className="block text-sm text-slate-400 mb-2 font-medium">
                                Code OTP (6 chiffres)
                            </label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                    <MdVpnKey size={20} />
                                </span>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="123456"
                                    className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl
                                               pl-11 pr-4 py-3 text-white placeholder-slate-500 text-center
                                               text-2xl tracking-[0.4em] font-mono focus:outline-none
                                               focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                    maxLength={6}
                                    required
                                    autoFocus
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500
                                       disabled:opacity-50 rounded-xl font-semibold text-white transition duration-200 cursor-pointer shadow-lg shadow-blue-600/10"
                        >
                            {loading ? 'Vérification...' : 'Se connecter'}
                        </button>
                        <button
                            type="button"
                            onClick={() => { setStep(1); setOtp(''); }}
                            className="text-slate-400 hover:text-white text-xs transition duration-200 text-center flex items-center justify-center gap-1.5 mt-1 cursor-pointer"
                        >
                            <MdArrowBack size={14} /> Retour à la saisie de l'email
                        </button>
                    </form>
                )}

                <p className="mt-8 text-center text-slate-500 text-sm border-t border-slate-800/80 pt-6">
                    Vous êtes employé ?{' '}
                    <Link to="/login" className="text-blue-400 hover:text-blue-300 hover:underline transition">
                        Connexion employé →
                    </Link>
                </p>
            </div>
        </div>
    );
}