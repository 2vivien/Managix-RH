import { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    MdPeople, MdHowToReg,
    MdEventNote, MdCheckCircle,
    MdAccessTime, MdCancel
} from 'react-icons/md';


const StatCard = ({ icon, label, value, color, sub }) => (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 text-sm">{label}</span>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                {icon}
            </div>
        </div>
        <p className="text-3xl font-bold text-white">{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
);


export default function AdminDashboard() {
    const [empStats,   setEmpStats]   = useState(null);
    const [regStats,   setRegStats]   = useState(null);
    const [leaveStats, setLeaveStats] = useState(null);
    const [todayAtt,   setTodayAtt]   = useState([]);
    const [loading,    setLoading]    = useState(true);


    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [emp, reg, leaves, att] = await Promise.allSettled([
                    api.get('/employees/stats',     { _skipLogout: true }),
                    api.get('/registrations/stats', { _skipLogout: true }),
                    api.get('/leaves/stats',        { _skipLogout: true }),
                    api.get('/attendance',          { _skipLogout: true }),
                ]);

                if (emp.status    === 'fulfilled') setEmpStats(emp.value.data?.stats || emp.value.data);
                if (reg.status    === 'fulfilled') setRegStats(reg.value.data?.stats || reg.value.data);
                if (leaves.status === 'fulfilled') setLeaveStats(leaves.value.data?.stats || leaves.value.data);

                // ✅ Correction : l'API renvoie { attendance: [...] }
                if (att.status === 'fulfilled') {
                    const data = att.value.data;
                    setTodayAtt(Array.isArray(data) ? data : (data?.attendance || []));
                }

            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);


    const formatTime = (dt) => dt
        ? new Date(dt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
        : '—';


    // ✅ Protection tableau pour le rendu
    const list = Array.isArray(todayAtt) ? todayAtt : [];


    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent
                                rounded-full animate-spin" />
            </div>
        );
    }


    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-white">Dashboard</h2>
                <p className="text-slate-400 text-sm mt-1">
                    {new Date().toLocaleDateString('fr-FR', {
                        weekday: 'long', year: 'numeric',
                        month: 'long',  day: 'numeric'
                    })}
                </p>
            </div>


            {/* Stats employés */}
            <div>
                <h3 className="text-slate-400 text-xs uppercase tracking-widest mb-3">
                    Présence du jour
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon={<MdPeople size={20} className="text-white" />}
                        label="Total employés"
                        value={empStats?.total ?? 0}
                        color="bg-blue-600"
                    />
                    <StatCard
                        icon={<MdCheckCircle size={20} className="text-white" />}
                        label="Présents"
                        value={empStats?.present ?? 0}
                        color="bg-green-600"
                    />
                    <StatCard
                        icon={<MdCancel size={20} className="text-white" />}
                        label="Absents"
                        value={empStats?.absent ?? 0}
                        color="bg-red-600"
                    />
                    <StatCard
                        icon={<MdEventNote size={20} className="text-white" />}
                        label="En congé"
                        value={empStats?.en_conge ?? 0}
                        color="bg-purple-600"
                    />
                </div>
            </div>


            {/* Stats inscriptions + congés */}
            <div>
                <h3 className="text-slate-400 text-xs uppercase tracking-widest mb-3">
                    Inscriptions & Congés
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon={<MdHowToReg size={20} className="text-white" />}
                        label="Inscriptions en attente"
                        value={regStats?.pending ?? 0}
                        color="bg-orange-500"
                        sub={`${regStats?.total ?? 0} total`}
                    />
                    <StatCard
                        icon={<MdCheckCircle size={20} className="text-white" />}
                        label="Inscriptions approuvées"
                        value={regStats?.approved ?? 0}
                        color="bg-green-600"
                    />
                    <StatCard
                        icon={<MdAccessTime size={20} className="text-white" />}
                        label="Congés en attente"
                        value={leaveStats?.pending ?? 0}
                        color="bg-orange-500"
                        sub={`${leaveStats?.total ?? 0} total`}
                    />
                    <StatCard
                        icon={<MdCheckCircle size={20} className="text-white" />}
                        label="Congés approuvés"
                        value={leaveStats?.approved ?? 0}
                        color="bg-green-600"
                    />
                </div>
            </div>


            {/* Pointages du jour */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-700">
                    <h3 className="font-semibold text-white">Pointages du jour</h3>
                </div>

                {list.length === 0 ? (
                    <div className="text-center text-slate-500 py-12">
                        Aucun pointage enregistré aujourd'hui.
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-400 text-left">
                                <th className="px-4 py-3 font-medium">Employé</th>
                                <th className="px-4 py-3 font-medium">Poste</th>
                                <th className="px-4 py-3 font-medium">Arrivée</th>
                                <th className="px-4 py-3 font-medium">Départ</th>
                                <th className="px-4 py-3 font-medium text-right">Heures</th>
                            </tr>
                        </thead>
                        <tbody>
                            {list.map((att) => (
                                <tr key={att.id}
                                    className="border-b border-slate-700/50 hover:bg-slate-700/20">
                                    <td className="px-4 py-3 text-white font-medium">
                                        {att.first_name} {att.last_name}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">
                                        {att.position || '—'}
                                    </td>
                                    <td className="px-4 py-3 text-green-400">
                                        {formatTime(att.arrival_time)}
                                    </td>
                                    <td className="px-4 py-3 text-red-400">
                                        {formatTime(att.departure_time)}
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium text-white">
                                        {att.work_hours ? `${att.work_hours}h` : '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}