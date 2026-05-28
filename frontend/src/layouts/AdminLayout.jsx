import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    MdDashboard, MdPeople, MdHowToReg,
    MdEventNote, MdBarChart, MdSettings,
    MdLogout, MdNotifications
} from 'react-icons/md';
import { useState, useEffect } from 'react';
import api from '../services/api';

const navItems = [
    { to: '/admin/dashboard',     icon: <MdDashboard size={20} />,  label: 'Dashboard'     },
    { to: '/admin/registrations', icon: <MdHowToReg size={20} />,   label: 'Inscriptions'  },
    { to: '/admin/employees',     icon: <MdPeople size={20} />,     label: 'Employés'      },
    { to: '/admin/leaves',        icon: <MdEventNote size={20} />,  label: 'Congés'        },
    { to: '/admin/reports',       icon: <MdBarChart size={20} />,   label: 'Rapports'      },
    { to: '/admin/settings',      icon: <MdSettings size={20} />,   label: 'Paramètres'    },
];

export default function AdminLayout() {
    const { user, logout }         = useAuth();
    const navigate                 = useNavigate();
    const [unread, setUnread]      = useState(0);
    const [collapsed, setCollapsed] = useState(false);

    useEffect(() => {
        const fetchUnread = async () => {
            try {
                const res = await api.get('/notifications', { headers: { 'x-skip-logout': true }});
                setUnread(res.data.unreadCount || 0);
            } catch (_) {}
        };
        fetchUnread();
        const interval = setInterval(fetchUnread, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/login/admin', { replace: true });
    };

    return (
        <div className="flex h-screen bg-slate-950 text-white overflow-hidden">

            {/* ── Sidebar ──────────────────────────────────── */}
            <aside className={`
                flex flex-col bg-slate-900 border-r border-slate-700
                transition-all duration-300
                ${collapsed ? 'w-16' : 'w-60'}
            `}>
                {/* Logo */}
                <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold shrink-0">
                        M
                    </div>
                    {!collapsed && (
                        <span className="font-semibold tracking-tight">Managix RH</span>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-4 flex flex-col gap-1 px-2">
                    {navItems.map(({ to, icon, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) => `
                                flex items-center gap-3 px-3 py-2.5 rounded-lg
                                text-sm transition-all duration-150
                                ${isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }
                            `}
                        >
                            <span className="shrink-0">{icon}</span>
                            {!collapsed && <span>{label}</span>}
                        </NavLink>
                    ))}
                </nav>

                {/* Collapse button */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="mx-2 mb-2 px-3 py-2 text-slate-500 hover:text-white
                               hover:bg-slate-800 rounded-lg text-sm transition text-left"
                >
                    {collapsed ? '→' : '← Réduire'}
                </button>
            </aside>

            {/* ── Contenu principal ─────────────────────────── */}
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* Topbar */}
                <header className="bg-slate-900 border-b border-slate-700 px-6 py-3
                                   flex items-center justify-between shrink-0">
                    <h1 className="font-semibold text-slate-200">
                        Bonjour, {user?.firstName} 👋
                    </h1>

                    <div className="flex items-center gap-3">
                        {/* Notifications */}
                        <button
                            onClick={() => navigate('/admin/settings')}
                            className="relative p-2 rounded-lg hover:bg-slate-800 transition text-slate-400 hover:text-white"
                        >
                            <MdNotifications size={22} />
                            {unread > 0 && (
                                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500
                                                 rounded-full text-xs flex items-center justify-center">
                                    {unread > 9 ? '9+' : unread}
                                </span>
                            )}
                        </button>

                        {/* Avatar + Logout */}
                        <div className="flex items-center gap-2 pl-3 border-l border-slate-700">
                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center
                                            justify-center text-sm font-bold uppercase">
                                {user?.firstName?.[0]}{user?.lastName?.[0]}
                            </div>
                            {!collapsed && (
                                <span className="text-sm text-slate-300">
                                    {user?.firstName} {user?.lastName}
                                </span>
                            )}
                            <button
                                onClick={handleLogout}
                                className="p-2 text-slate-400 hover:text-red-400
                                           hover:bg-slate-800 rounded-lg transition"
                                title="Déconnexion"
                            >
                                <MdLogout size={18} />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Page */}
                <main className="flex-1 overflow-y-auto p-6 bg-slate-950">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}