import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md';

export default function LoginEmployee() {
    const { loginEmployee } = useAuth();
    const navigate          = useNavigate();
    const [form, setForm]   = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [showPwd, setShowPwd] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/auth/employee/login', form);

            loginEmployee(
                {
                    ...res.data.user,
                    isFirstLogin: res.data.isFirstLogin,
                },
                res.data.token
            );

            toast.success('Connexion réussie !');

            if (res.data.isFirstLogin) {
                navigate('/employee/change-password', { replace: true });
            } else {
                navigate('/employee/dashboard', { replace: true });
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Identifiants incorrects.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md relative">
            {/* Glow decorative behind */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-sky-500 rounded-2xl blur opacity-20 transition duration-1000" />
            
            <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-sky-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg shadow-blue-500/20">
                        E
                    </div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                        Connexion Collaborateur
                    </h1>
                    <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
                        Accédez à votre espace personnel et pointages
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="vous@entreprise.com"
                                className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl
                                           pl-11 pr-4 py-3 text-white placeholder-slate-500
                                           focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-slate-400 mb-2 font-medium">
                            Mot de passe
                        </label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                                <MdLock size={20} />
                            </span>
                            <input
                                type={showPwd ? 'text' : 'password'}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl
                                           pl-11 pr-12 py-3 text-white placeholder-slate-500
                                           focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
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

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500
                                   disabled:opacity-50 rounded-xl font-semibold text-white transition duration-200 cursor-pointer shadow-lg shadow-blue-600/10"
                    >
                        {loading ? 'Connexion en cours...' : 'Se connecter'}
                    </button>
                </form>

                <div className="mt-8 flex flex-col gap-2 text-center text-sm text-slate-500 border-t border-slate-800/80 pt-6">
                    <p>
                        Pas encore de compte ?{' '}
                        <Link to="/register" className="text-blue-400 hover:text-blue-300 hover:underline font-medium transition">
                            S'inscrire
                        </Link>
                    </p>
                    <p>
                        Vous êtes administrateur ?{' '}
                        <Link to="/login/admin" className="text-blue-400 hover:text-blue-300 hover:underline font-medium transition">
                            Connexion admin
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}