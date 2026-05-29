import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MdPerson, MdEmail, MdPhone, MdWork, MdTimeline, MdLock, MdVpnKey, MdClose, MdVisibility, MdVisibilityOff } from 'react-icons/md';

export default function Register() {
    const navigate             = useNavigate();
    const [loading, setLoading] = useState(false);
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [showPwd, setShowPwd] = useState(false);
    const [form, setForm]      = useState({
        first_name : '',
        last_name  : '',
        email      : '',
        phone      : '',
        position   : '',
        seniority  : '',
        password   : '',
        otp        : ''
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/registrations/request-otp', { email: form.email });
            toast.success(res.data?.message || 'Code OTP de vérification envoyé !');
            setShowOtpModal(true);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription.');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmRegistration = async (e) => {
        e.preventDefault();
        if (!form.otp) {
            toast.error("Veuillez saisir le code OTP reçu.");
            return;
        }
        setConfirmLoading(true);
        try {
            await api.post('/registrations', form);
            toast.success('Inscription soumise ! En attente de validation par l\'administrateur.');
            setShowOtpModal(false);
            navigate('/login', { replace: true });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Code OTP incorrect ou expiré.');
        } finally {
            setConfirmLoading(false);
        }
    };

    return (
        <div className="w-full max-w-lg relative my-8">
            {/* Glow decorative behind */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-sky-500 rounded-2xl blur opacity-20 transition duration-1000" />

            <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-sky-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg shadow-blue-500/20">
                        M
                    </div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                        Créer un compte employé
                    </h1>
                    <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
                        Votre demande sera soumise pour validation administrative
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                    {/* Nom + Prénom */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-2 font-medium">Prénom *</label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                    <MdPerson size={18} />
                                </span>
                                <input
                                    type="text"
                                    name="first_name"
                                    value={form.first_name}
                                    onChange={handleChange}
                                    placeholder="Marie"
                                    className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl pl-11 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-2 font-medium">Nom *</label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                    <MdPerson size={18} />
                                </span>
                                <input
                                    type="text"
                                    name="last_name"
                                    value={form.last_name}
                                    onChange={handleChange}
                                    placeholder="Dupont"
                                    className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl pl-11 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2 font-medium">Email *</label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                <MdEmail size={18} />
                            </span>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="marie@entreprise.com"
                                className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl pl-11 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                required
                            />
                        </div>
                    </div>

                    {/* Mot de passe */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2 font-medium">Mot de passe *</label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                <MdLock size={18} />
                            </span>
                            <input
                                type={showPwd ? 'text' : 'password'}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Minimum 8 caractères"
                                className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl pl-11 pr-12 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPwd(!showPwd)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition cursor-pointer"
                            >
                                {showPwd ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                            </button>
                        </div>
                    </div>

                    {/* Téléphone */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-2 font-medium">
                            Téléphone <span className="text-slate-600">(optionnel)</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                <MdPhone size={18} />
                            </span>
                            <input
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="+229 97 00 00 00"
                                className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl pl-11 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                            />
                        </div>
                    </div>

                    {/* Poste + Ancienneté */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-2 font-medium">
                                Poste <span className="text-slate-600">(optionnel)</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                    <MdWork size={18} />
                                </span>
                                <input
                                    type="text"
                                    name="position"
                                    value={form.position}
                                    onChange={handleChange}
                                    placeholder="Développeur..."
                                    className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl pl-11 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-2 font-medium">
                                Ancienneté <span className="text-slate-600">(optionnel)</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                    <MdTimeline size={18} />
                                </span>
                                <select
                                    name="seniority"
                                    value={form.seniority}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl pl-11 pr-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                >
                                    <option value="">Sélectionner...</option>
                                    <option value="junior">Junior (0-2 ans)</option>
                                    <option value="mid">Confirmé (2-5 ans)</option>
                                    <option value="senior">Senior (5+ ans)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 disabled:opacity-50 rounded-xl font-semibold text-white transition duration-200 cursor-pointer shadow-lg shadow-blue-600/10 mt-2"
                    >
                        {loading ? 'Traitement en cours...' : 'Soumettre ma demande'}
                    </button>
                </form>

                <p className="mt-8 text-center text-slate-500 text-sm border-t border-slate-800/80 pt-6">
                    Déjà un compte ?{' '}
                    <Link to="/login" className="text-blue-400 hover:text-blue-300 hover:underline font-medium transition">
                        Se connecter
                    </Link>
                </p>
            </div>

            {/* OTP Verification Modal Overlay */}
            {showOtpModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4">
                    <div className="relative bg-slate-900 border border-slate-850 rounded-2xl p-8 max-w-sm w-full shadow-2xl">
                        {/* Close button */}
                        <button 
                            onClick={() => setShowOtpModal(false)}
                            className="absolute right-4 top-4 text-slate-400 hover:text-white transition cursor-pointer"
                        >
                            <MdClose size={22} />
                        </button>
                        
                        <div className="text-center mb-6">
                            <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                                <MdVpnKey size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-white">Vérification de l'e-mail</h3>
                            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                                Un code OTP de validation a été envoyé à <strong>{form.email}</strong>. Saisissez-le ci-dessous pour confirmer.
                            </p>
                        </div>

                        <form onSubmit={handleConfirmRegistration} className="flex flex-col gap-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-2 font-medium">Code OTP *</label>
                                <input
                                    type="text"
                                    name="otp"
                                    value={form.otp}
                                    onChange={handleChange}
                                    placeholder="Ex: 123456"
                                    maxLength={6}
                                    className="w-full bg-slate-950 border border-slate-700/60 rounded-xl px-4 py-3 text-white text-center text-2xl font-mono tracking-widest focus:outline-none focus:border-blue-500 transition"
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="flex gap-3 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowOtpModal(false)}
                                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-750 text-white rounded-xl font-medium transition text-sm border border-slate-700/60 cursor-pointer"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={confirmLoading}
                                    className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 disabled:opacity-50 text-white rounded-xl font-semibold transition text-sm cursor-pointer shadow-lg shadow-blue-500/15"
                                >
                                    {confirmLoading ? 'Validation...' : 'Confirmer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}