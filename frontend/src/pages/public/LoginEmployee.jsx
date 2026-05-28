import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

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

            // on stocke bien isFirstLogin dans le user
            loginEmployee(
                {
                    ...res.data.user,
                    isFirstLogin: res.data.isFirstLogin,
                },
                res.data.token
            );

            toast.success('Connexion réussie !');

            // 🔥 Redirection corrigée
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
        <div className="w-full max-w-md">
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center
                                    justify-center text-xl font-bold mx-auto mb-4">
                        M
                    </div>
                    <h1 className="text-2xl font-bold">Connexion Employé</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Accédez à votre espace personnel
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">
                            Adresse email
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="vous@entreprise.com"
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                       px-4 py-2.5 text-white placeholder-slate-500
                                       focus:outline-none focus:border-green-500 transition"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-slate-400 mb-1.5">
                            Mot de passe
                        </label>
                        <div className="relative">
                            <input
                                type={showPwd ? 'text' : 'password'}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg
                                           px-4 py-2.5 text-white placeholder-slate-500 pr-12
                                           focus:outline-none focus:border-green-500 transition"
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
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 bg-green-600 hover:bg-green-700
                                   disabled:opacity-50 rounded-lg font-medium transition mt-1"
                    >
                        {loading ? 'Connexion...' : 'Se connecter'}
                    </button>
                </form>

                <div className="mt-6 flex flex-col gap-2 text-center text-sm text-slate-500">
                    <p>
                        Pas encore de compte ?{' '}
                        <Link to="/register" className="text-green-400 hover:underline">
                            S'inscrire
                        </Link>
                    </p>
                    <p>
                        Administrateur ?{' '}
                        <Link to="/login/admin" className="text-blue-400 hover:underline">
                            Connexion admin
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}