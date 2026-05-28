import { Link } from 'react-router-dom';
import {
    MdPeople, MdAccessTime,
    MdEventNote, MdBarChart
} from 'react-icons/md';

const features = [
    {
        icon : <MdPeople size={28} className="text-blue-400" />,
        title: 'Gestion des employés',
        desc : 'Centralisez les informations de vos collaborateurs et suivez leurs profils.'
    },
    {
        icon : <MdAccessTime size={28} className="text-green-400" />,
        title: 'Pointage en temps réel',
        desc : 'Arrivée, pause et départ enregistrés instantanément avec calcul automatique des heures.'
    },
    {
        icon : <MdEventNote size={28} className="text-purple-400" />,
        title: 'Gestion des congés',
        desc : 'Soumettez et gérez les demandes de congé avec workflow de validation admin.'
    },
    {
        icon : <MdBarChart size={28} className="text-orange-400" />,
        title: 'Rapports & statistiques',
        desc : 'Générez des rapports détaillés sur les présences et les congés par période.'
    },
];

export default function Home() {
    return (
        <div className="w-full max-w-4xl mx-auto text-center">

            {/* Hero */}
            <div className="mb-16">
                <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-600/30
                                text-blue-400 text-sm px-4 py-1.5 rounded-full mb-6">
                    ✦ Solution RH tout-en-un
                </div>
                <h1 className="text-5xl font-bold tracking-tight mb-6 leading-tight">
                    Gérez vos RH avec
                    <span className="text-blue-500"> Managix</span>
                </h1>
                <p className="text-slate-400 text-lg max-w-xl mx-auto mb-10">
                    Une plateforme simple et efficace pour gérer les employés,
                    les présences et les congés de votre entreprise.
                </p>

                <div className="flex items-center justify-center gap-4">
                    <Link
                        to="/register"
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-700
                                   rounded-xl font-medium transition text-white"
                    >
                        Créer un compte
                    </Link>
                    <Link
                        to="/login"
                        className="px-8 py-3 bg-slate-800 hover:bg-slate-700
                                   rounded-xl font-medium transition text-white
                                   border border-slate-600"
                    >
                        Se connecter
                    </Link>
                </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-left">
                {features.map(({ icon, title, desc }) => (
                    <div
                        key={title}
                        className="bg-slate-800/50 border border-slate-700 rounded-xl p-6
                                   hover:border-slate-500 transition"
                    >
                        <div className="mb-3">{icon}</div>
                        <h3 className="font-semibold text-white mb-1">{title}</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
                    </div>
                ))}
            </div>

            {/* Admin link */}
            <p className="mt-12 text-slate-500 text-sm">
                Vous êtes administrateur ?{' '}
                <Link to="/login/admin" className="text-blue-400 hover:underline">
                    Connexion admin →
                </Link>
            </p>

            {/* Lien setup — à supprimer après la 1ère connexion */}
            <p className="mt-4 text-slate-600 text-xs">
                Première installation ?{' '}
                <Link to="/setup" className="text-slate-500 hover:text-white hover:underline">
                    Configurer l'administrateur
                </Link>
            </p>
            
        </div>
    );
}

