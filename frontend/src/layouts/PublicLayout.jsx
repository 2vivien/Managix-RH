import { Outlet, Link, useLocation } from 'react-router-dom';

export default function PublicLayout() {
    const { pathname } = useLocation();
    const isLandingPage = pathname === '/';

    return (
        <div className="min-h-screen bg-slate-900 text-white flex flex-col">

            {/* ── Header (uniquement hors landing page) ── */}
            {!isLandingPage && (
                <header className="border-b border-slate-700 px-6 py-4 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">
                            M
                        </div>
                        <span className="font-semibold text-lg tracking-tight">Managix RH</span>
                    </Link>

                    <nav className="flex items-center gap-4 text-sm">
                        {pathname !== '/register' && (
                            <Link
                                to="/register"
                                className="text-slate-400 hover:text-white transition"
                            >
                                S'inscrire
                            </Link>
                        )}
                        {pathname !== '/login' && (
                            <Link
                                to="/login"
                                className="px-4 py-1.5 bg-blue-600 rounded-lg hover:bg-blue-700 transition"
                            >
                                Connexion
                            </Link>
                        )}
                    </nav>
                </header>
            )}

            {/* ── Contenu ── */}
            <main className={`flex-1 ${isLandingPage ? 'w-full' : 'flex items-center justify-center px-4 py-12'}`}>
                <Outlet />
            </main>

            {/* ── Footer (uniquement hors landing page) ── */}
            {!isLandingPage && (
                <footer className="border-t border-slate-700 px-6 py-4 text-center text-slate-500 text-sm">
                    © {new Date().getFullYear()} Managix RH — Tous droits réservés
                </footer>
            )}

        </div>
    );
}