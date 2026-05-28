import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function Register() {
    const navigate             = useNavigate();
    const [loading, setLoading] = useState(false);
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);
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

    // La soumission du formulaire demande l'OTP et ouvre le modal
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Demande de code OTP à l'API (vérifie aussi si l'email existe déjà)
            const res = await api.post('/registrations/request-otp', { email: form.email });
            toast.success(res.data?.message || 'Code OTP de vérification envoyé !');
            setShowOtpModal(true);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription.');
        } finally {
            setLoading(false);
        }
    };

    // La confirmation dans le modal soumet définitivement l'inscription avec l'OTP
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
        <div className="w-full max-w-lg">
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-8">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center
                                    justify-center text-xl font-bold mx-auto mb-4">
                        M
                    </div>
                    <h1 className="text-2xl font-bold">Créer un compte</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Votre demande sera validée par un administrateur
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                    {/* Nom + Prénom */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">Prénom *</label>
                            <input
                                type="text"
                                name="first_name"
                                value={form.first_name}
                                onChange={handleChange}
                                placeholder="Marie"
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white placeholder-slate-500
                                           focus:outline-none focus:border-blue-500 transition"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">Nom *</label>
                            <input
                                type="text"
                                name="last_name"
                                value={form.last_name}
                                onChange={handleChange}
                                placeholder="Dupont"
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white placeholder-slate-500
                                           focus:outline-none focus:border-blue-500 transition"
                                required
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">Email *</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="marie@entreprise.com"
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                       px-4 py-2.5 text-white placeholder-slate-500
                                       focus:outline-none focus:border-blue-500 transition"
                            required
                        />
                    </div>

                    {/* Mot de passe */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">Mot de passe *</label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Minimum 8 caractères"
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                       px-4 py-2.5 text-white placeholder-slate-500
                                       focus:outline-none focus:border-blue-500 transition"
                            required
                        />
                    </div>

                    {/* Téléphone */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">
                            Téléphone <span className="text-slate-600">(optionnel)</span>
                        </label>
                        <input
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            placeholder="+229 97 00 00 00"
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                       px-4 py-2.5 text-white placeholder-slate-500
                                       focus:outline-none focus:border-blue-500 transition"
                        />
                    </div>

                    {/* Poste */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">
                            Poste <span className="text-slate-600">(optionnel)</span>
                        </label>
                        <input
                            type="text"
                            name="position"
                            value={form.position}
                            onChange={handleChange}
                            placeholder="Développeur, Comptable..."
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                       px-4 py-2.5 text-white placeholder-slate-500
                                       focus:outline-none focus:border-blue-500 transition"
                        />
                    </div>

                    {/* Ancienneté */}
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">
                            Ancienneté <span className="text-slate-600">(optionnel)</span>
                        </label>
                        <select
                            name="seniority"
                            value={form.seniority}
                            onChange={handleChange}
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                       px-4 py-2.5 text-white focus:outline-none
                                       focus:border-blue-500 transition"
                        >
                            <option value="">Sélectionner...</option>
                            <option value="junior">Junior (0-2 ans)</option>
                            <option value="mid">Confirmé (2-5 ans)</option>
                            <option value="senior">Senior (5+ ans)</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700
                                   disabled:opacity-50 rounded-lg font-medium transition mt-1"
                    >
                        {loading ? 'Envoi en cours...' : 'Soumettre ma demande'}
                    </button>
                </form>

                {showOtpModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
                        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                            <h3 className="text-xl font-bold text-white mb-2 text-center">Vérification de l'e-mail</h3>
                            <p className="text-slate-400 text-sm mb-6 text-center">
                                Un code OTP de validation a été envoyé à <strong>{form.email}</strong>. Veuillez le saisir ci-dessous pour finaliser votre demande.
                            </p>
                            <form onSubmit={handleConfirmRegistration} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1.5 font-medium">Code OTP *</label>
                                    <input
                                        type="text"
                                        name="otp"
                                        value={form.otp}
                                        onChange={handleChange}
                                        placeholder="Ex: 123456"
                                        maxLength={6}
                                        className="w-full bg-slate-950 border border-slate-600 rounded-lg px-4 py-2.5 text-white text-center text-2xl font-mono tracking-widest focus:outline-none focus:border-blue-500 transition"
                                        required
                                        autoFocus
                                    />
                                </div>
                                <div className="flex gap-3 mt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowOtpModal(false)}
                                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white rounded-lg font-medium transition text-sm cursor-pointer"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={confirmLoading}
                                        className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg font-medium transition text-sm cursor-pointer"
                                    >
                                        {confirmLoading ? 'Vérification...' : 'Confirmer'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <p className="mt-6 text-center text-slate-500 text-sm">
                    Déjà un compte ?{' '}
                    <Link to="/login" className="text-blue-400 hover:underline">
                        Se connecter
                    </Link>
                </p>
            </div>
        </div>
    );
}