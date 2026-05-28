import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
    MdAccessTime, MdEventNote,
    MdCheckCircle, MdLogout
} from 'react-icons/md';

const StatCard = ({ icon, label, value, color }) => (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-slate-400 text-sm">{label}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    </div>
);

export default function EmployeeDashboard() {
    const { user }                   = useAuth();
    const [attendance, setAttendance] = useState(null);
    const [leaves, setLeaves]         = useState([]);
    const [loading, setLoading]       = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const fetchData = async () => {
        try {
            const [attRes, leaveRes] = await Promise.all([
                api.get('/attendance/me/today'),
                api.get('/leaves/me')
            ]);
            setAttendance(attRes.data.attendance);
            setLeaves(leaveRes.data.leaves);
        } catch (err) {
            toast.error('Erreur lors du chargement des données.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleAction = async (action) => {
        setActionLoading(true);
        try {
            const endpoints = {
                checkIn    : '/attendance/check-in',
                breakStart : '/attendance/break-start',
                breakEnd   : '/attendance/break-end',
                checkOut   : '/attendance/check-out'
            };
            const res = await api.post(endpoints[action]);
            toast.success(res.data.message);
            setAttendance(res.data.attendance);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur.');
        } finally {
            setActionLoading(false);
        }
    };

    const formatTime = (dt) => dt
        ? new Date(dt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
        : '--:--';

    const pendingLeaves = leaves.filter(l => l.status === 'pending').length;
    const approvedLeaves = leaves.filter(l => l.status === 'approved').length;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-green-500 border-t-transparent
                                rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">

            {/* Titre */}
            <div>
                <h2 className="text-2xl font-bold text-white">Mon Dashboard</h2>
                <p className="text-slate-400 text-sm mt-1">
                    {new Date().toLocaleDateString('fr-FR', {
                        weekday: 'long', year: 'numeric',
                        month: 'long',  day: 'numeric'
                    })}
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                    icon={<MdAccessTime size={24} className="text-white" />}
                    label="Heures aujourd'hui"
                    value={attendance?.work_hours ? `${attendance.work_hours}h` : '0h'}
                    color="bg-green-600"
                />
                <StatCard
                    icon={<MdEventNote size={24} className="text-white" />}
                    label="Congés en attente"
                    value={pendingLeaves}
                    color="bg-orange-500"
                />
                <StatCard
                    icon={<MdCheckCircle size={24} className="text-white" />}
                    label="Congés approuvés"
                    value={approvedLeaves}
                    color="bg-blue-600"
                />
            </div>

            {/* Pointage du jour */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
                <h3 className="font-semibold text-white mb-5">Pointage du jour</h3>

                {/* Timeline */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                    {[
                        { label: 'Arrivée',     value: formatTime(attendance?.arrival_time),      color: 'text-green-400' },
                        { label: 'Début pause', value: formatTime(attendance?.break_start_time),  color: 'text-orange-400' },
                        { label: 'Fin pause',   value: formatTime(attendance?.break_end_time),    color: 'text-blue-400' },
                        { label: 'Départ',      value: formatTime(attendance?.departure_time),    color: 'text-red-400' },
                    ].map(({ label, value, color }) => (
                        <div key={label}
                             className="bg-slate-900 rounded-lg p-3 text-center">
                            <p className="text-slate-500 text-xs mb-1">{label}</p>
                            <p className={`text-lg font-bold ${color}`}>{value}</p>
                        </div>
                    ))}
                </div>

                {/* Boutons d'action */}
                <div className="flex flex-wrap gap-3">
                    {!attendance?.arrival_time && (
                        <button
                            onClick={() => handleAction('checkIn')}
                            disabled={actionLoading}
                            className="px-5 py-2 bg-green-600 hover:bg-green-700
                                       rounded-lg text-sm font-medium disabled:opacity-50 transition"
                        >
                            ✅ Pointer l'arrivée
                        </button>
                    )}
                    {attendance?.arrival_time && !attendance?.break_start_time
                     && !attendance?.departure_time && (
                        <button
                            onClick={() => handleAction('breakStart')}
                            disabled={actionLoading}
                            className="px-5 py-2 bg-orange-500 hover:bg-orange-600
                                       rounded-lg text-sm font-medium disabled:opacity-50 transition"
                        >
                            ⏸ Début de pause
                        </button>
                    )}
                    {attendance?.break_start_time && !attendance?.break_end_time && (
                        <button
                            onClick={() => handleAction('breakEnd')}
                            disabled={actionLoading}
                            className="px-5 py-2 bg-blue-600 hover:bg-blue-700
                                       rounded-lg text-sm font-medium disabled:opacity-50 transition"
                        >
                            ▶ Fin de pause
                        </button>
                    )}
                    {attendance?.arrival_time && !attendance?.departure_time && (
                        <button
                            onClick={() => handleAction('checkOut')}
                            disabled={actionLoading}
                            className="px-5 py-2 bg-red-600 hover:bg-red-700
                                       rounded-lg text-sm font-medium disabled:opacity-50 transition"
                        >
                            <MdLogout size={16} className="inline mr-1" />
                            Pointer le départ
                        </button>
                    )}
                    {attendance?.departure_time && (
                        <div className="px-5 py-2 bg-slate-700 rounded-lg text-sm text-slate-400">
                            ✓ Journée terminée — {attendance.work_hours}h travaillées
                        </div>
                    )}
                </div>
            </div>

            {/* Derniers congés */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
                <h3 className="font-semibold text-white mb-4">Mes dernières demandes de congé</h3>

                {leaves.length === 0 ? (
                    <p className="text-slate-500 text-sm">Aucune demande de congé.</p>
                ) : (
                    <div className="flex flex-col gap-2">
                        {leaves.slice(0, 3).map((leave) => (
                            <div key={leave.id}
                                 className="flex items-center justify-between bg-slate-900
                                            rounded-lg px-4 py-3 text-sm">
                                <span className="text-slate-300">
                                    {new Date(leave.start_date).toLocaleDateString('fr-FR')}
                                    {' → '}
                                    {new Date(leave.end_date).toLocaleDateString('fr-FR')}
                                    <span className="text-slate-500 ml-2">
                                        ({leave.nb_days} jour{leave.nb_days > 1 ? 's' : ''})
                                    </span>
                                </span>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                    leave.status === 'approved' ? 'bg-green-600/20 text-green-400' :
                                    leave.status === 'rejected' ? 'bg-red-600/20 text-red-400' :
                                    'bg-orange-600/20 text-orange-400'
                                }`}>
                                    {leave.status === 'approved' ? 'Approuvé' :
                                     leave.status === 'rejected' ? 'Rejeté' : 'En attente'}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}