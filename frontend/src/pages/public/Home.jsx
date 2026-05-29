import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    MdPeople, MdAccessTime,
    MdEventNote, MdBarChart,
    MdCheckCircle, MdArrowForward,
    MdLock, MdShield, MdCloudDone,
    MdMenu, MdClose
} from 'react-icons/md';

const features = [
    {
        icon : <MdAccessTime size={28} className="text-blue-600" />,
        title: 'Pointage Intelligent',
        desc : 'Arrivées, départs et pauses enregistrées en un clic avec calcul automatique des heures travaillées.'
    },
    {
        icon : <MdEventNote size={28} className="text-blue-600" />,
        title: 'Suivi des Absences & Congés',
        desc : 'Formulation de demandes de congés et workflow d\'approbation administrateur en temps réel.'
    },
    {
        icon : <MdPeople size={28} className="text-blue-600" />,
        title: 'Gestion Administrative',
        desc : 'Centralisation complète des fiches collaborateurs, rôles et affectations de départements.'
    },
    {
        icon : <MdBarChart size={28} className="text-blue-600" />,
        title: 'Rapports RH & Analyses',
        desc : 'Suivi analytique détaillé et export des présences et des congés sur des périodes personnalisées.'
    },
];

export default function Home() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans overflow-x-hidden">
            
            {/* ── Navbar ── */}
            <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-slate-100 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-base text-white shadow-lg shadow-blue-500/20">
                            M
                        </div>
                        <span className="font-bold text-xl tracking-tight text-slate-900">
                            Managix <span className="text-blue-600">RH</span>
                        </span>
                    </Link>

                    {/* Nav Links - Desktop */}
                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
                        <a href="#features" className="hover:text-blue-600 transition">Fonctionnalités</a>
                        <a href="#stats" className="hover:text-blue-600 transition">Chiffres</a>
                        <a href="#steps" className="hover:text-blue-600 transition">Guide</a>
                        <Link to="/setup" className="hover:text-blue-600 text-slate-500 transition">Setup Initial</Link>
                    </nav>

                    {/* Action Buttons - Desktop */}
                    <div className="hidden md:flex items-center gap-4">
                        <Link to="/login/admin" className="text-xs text-slate-500 hover:text-slate-900 transition font-medium">
                            Espace Admin
                        </Link>
                        <Link to="/login" className="px-4 py-2 text-sm bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-755 rounded-xl transition font-medium">
                            Connexion
                        </Link>
                        <Link to="/register" className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition shadow-lg shadow-blue-600/10 font-medium">
                            S'inscrire
                        </Link>
                    </div>

                    {/* Mobile Menu Btn */}
                    <button 
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
                        className="md:hidden text-slate-600 hover:text-slate-900 focus:outline-none"
                    >
                        {mobileMenuOpen ? <MdClose size={26} /> : <MdMenu size={26} />}
                    </button>
                </div>

                {/* Mobile Menu Panel */}
                {mobileMenuOpen && (
                    <div className="md:hidden bg-white border-b border-slate-100 px-6 py-6 flex flex-col gap-4 text-slate-600">
                        <a href="#features" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-600 text-base py-1">Fonctionnalités</a>
                        <a href="#stats" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-600 text-base py-1">Chiffres</a>
                        <a href="#steps" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-600 text-base py-1">Guide</a>
                        <Link to="/setup" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-600 text-base py-1">Setup Initial</Link>
                        <hr className="border-slate-100 my-2" />
                        <div className="flex flex-col gap-3">
                            <Link to="/login/admin" onClick={() => setMobileMenuOpen(false)} className="text-center text-sm py-2 text-slate-500">
                                Espace Admin
                            </Link>
                            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2 bg-slate-50 border border-slate-200 rounded-xl">
                                Connexion
                            </Link>
                            <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="text-center py-2 bg-blue-600 rounded-xl font-medium text-white">
                                S'inscrire
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {/* ── Hero Section ── */}
            <section className="relative pt-20 pb-28 md:pt-28 px-6 overflow-hidden bg-slate-50/50">
                {/* Subtle blue background decorative glows */}
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[140px] pointer-events-none z-0" />
                <div className="absolute top-10 right-10 w-[400px] h-[400px] bg-sky-500/5 rounded-full blur-[120px] pointer-events-none z-0" />
                
                <div className="max-w-5xl mx-auto text-center relative z-10">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-600 text-xs px-4 py-1.5 rounded-full mb-8 font-medium shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Portail RH Local & Cloud Moderne
                    </div>

                    {/* Headline */}
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight mb-8 leading-tight text-slate-900">
                        Simplifiez la Gestion RH<br />
                        <span className="text-blue-600">
                            Optimisez la Productivité
                        </span>
                    </h1>

                    {/* Sub-headline */}
                    <p className="text-slate-600 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
                        Pilotez vos présences, pointages, demandes de congés et effectifs en temps réel grâce à une interface ergonomique et sécurisée par OTP.
                    </p>

                    {/* CTAs */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
                        <Link 
                            to="/register" 
                            className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition shadow-lg shadow-blue-500/20 text-base flex items-center justify-center gap-2"
                        >
                            Créer mon compte <MdArrowForward size={18} />
                        </Link>
                        <Link 
                            to="/login" 
                            className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-medium transition text-base shadow-sm"
                        >
                            Espace Personnel
                        </Link>
                    </div>

                    {/* ── Premium Browser Dashboard Mockup ── */}
                    <div className="relative mt-8 max-w-4xl mx-auto bg-white border border-slate-200/80 rounded-2xl p-2.5 shadow-2xl shadow-slate-200/50 animate-fade-in z-20">
                        {/* Windows Controls */}
                        <div className="flex items-center gap-1.5 px-3 py-2 border-b border-slate-100 bg-slate-50/50 rounded-t-xl">
                            <span className="w-3 h-3 rounded-full bg-slate-200 block" />
                            <span className="w-3 h-3 rounded-full bg-slate-200 block" />
                            <span className="w-3 h-3 rounded-full bg-slate-200 block" />
                            <div className="h-4 w-28 bg-slate-200/55 rounded-md mx-auto" />
                        </div>
                        
                        {/* Dashboard Body Mockup */}
                        <div className="bg-white rounded-b-xl overflow-hidden grid grid-cols-5 h-[340px] md:h-[400px]">
                            {/* Fake Sidebar */}
                            <div className="col-span-1 border-r border-slate-100 bg-slate-50/50 p-3 hidden sm:flex flex-col gap-3 text-left">
                                <div className="h-6 bg-slate-200/70 rounded-md w-3/4 mb-4" />
                                <div className="h-4 bg-blue-500/10 rounded-md w-full" />
                                <div className="h-4 bg-slate-200/50 rounded-md w-5/6" />
                                <div className="h-4 bg-slate-200/50 rounded-md w-4/5" />
                                <div className="h-4 bg-slate-200/50 rounded-md w-2/3" />
                            </div>
                            
                            {/* Fake Content Area */}
                            <div className="col-span-5 sm:col-span-4 p-4 md:p-6 text-left flex flex-col gap-5 overflow-hidden">
                                <div className="flex justify-between items-center">
                                    <div className="space-y-1">
                                        <div className="h-5 bg-slate-200 rounded-md w-48" />
                                        <div className="h-3.5 bg-slate-100 rounded-md w-28" />
                                    </div>
                                    <div className="h-7 bg-blue-50 border border-blue-100 rounded-full w-24" />
                                </div>
                                
                                {/* Grid Cards */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-slate-50/80 border border-slate-100 p-4 rounded-xl space-y-2">
                                        <div className="h-3.5 bg-slate-200 rounded w-20" />
                                        <div className="h-6 bg-blue-600 rounded w-10" />
                                    </div>
                                    <div className="bg-slate-50/80 border border-slate-100 p-4 rounded-xl space-y-2">
                                        <div className="h-3.5 bg-slate-200 rounded w-16" />
                                        <div className="h-6 bg-blue-500/80 rounded w-8" />
                                    </div>
                                    <div className="bg-slate-50/80 border border-slate-100 p-4 rounded-xl space-y-2">
                                        <div className="h-3.5 bg-slate-200 rounded w-24" />
                                        <div className="h-6 bg-blue-400/80 rounded w-12" />
                                    </div>
                                </div>
                                
                                {/* Pointage Card Mockup */}
                                <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-xl flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-650 font-bold">⏱️</div>
                                        <div>
                                            <div className="h-4 bg-slate-200 rounded w-32 mb-1" />
                                            <div className="h-3 bg-slate-100 rounded w-20" />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="h-8 bg-blue-600 rounded-lg w-20" />
                                        <div className="h-8 bg-slate-200 rounded-lg w-16" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Floating Role Badges */}
                        <div className="absolute top-28 -left-12 bg-white border border-slate-200 shadow-xl rounded-full px-4 py-1.5 text-xs text-blue-600 font-semibold flex items-center gap-1.5 backdrop-blur-sm z-30 hidden lg:flex">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                            Directeur RH
                        </div>
                        <div className="absolute top-14 -right-10 bg-white border border-slate-200 shadow-xl rounded-full px-4 py-1.5 text-xs text-blue-600 font-semibold flex items-center gap-1.5 backdrop-blur-sm z-30 hidden lg:flex">
                            <span className="w-2 h-2 rounded-full bg-blue-600" />
                            Administrateur
                        </div>
                        <div className="absolute bottom-24 -right-16 bg-white border border-slate-200 shadow-xl rounded-full px-4 py-1.5 text-xs text-blue-600 font-semibold flex items-center gap-1.5 backdrop-blur-sm z-30 hidden lg:flex">
                            <span className="w-2 h-2 rounded-full bg-blue-400" />
                            Collaborateur
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Partner Logos Bar ── */}
            <section className="border-y border-slate-100 bg-slate-50/50 py-10 px-6 text-center">
                <div className="max-w-7xl mx-auto flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-40 select-none text-slate-400">
                    <span className="text-lg font-black tracking-widest font-mono">AETHER</span>
                    <span className="text-lg font-black tracking-widest font-mono">LUMEN</span>
                    <span className="text-lg font-black tracking-widest font-mono">APEX</span>
                    <span className="text-lg font-black tracking-widest font-mono">CEREBRO</span>
                    <span className="text-lg font-black tracking-widest font-mono">NEXUS</span>
                </div>
            </section>

            {/* ── Features Section ── */}
            <section id="features" className="py-24 px-6 relative">
                <div className="max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-16 space-y-4">
                        <h2 className="text-xs uppercase font-semibold text-blue-600 tracking-wider">Fonctionnalités avancées</h2>
                        <h3 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
                            Des outils puissants conçus pour performer
                        </h3>
                        <p className="text-slate-500 max-w-xl mx-auto text-sm md:text-base">
                            Notre plateforme intègre tous les modules requis pour moderniser et simplifier la routine administrative de vos équipes.
                        </p>
                    </div>

                    {/* Features Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {features.map(({ icon, title, desc }) => (
                            <div 
                                key={title}
                                className="bg-white border border-slate-100 hover:border-blue-200 rounded-2xl p-6 transition flex items-start gap-4 shadow-sm hover:shadow-md"
                            >
                                <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl shrink-0">
                                    {icon}
                                </div>
                                <div className="space-y-1.5">
                                    <h4 className="font-semibold text-slate-900 text-lg">{title}</h4>
                                    <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Stats / Trust Section ── */}
            <section id="stats" className="py-24 px-6 bg-slate-50/50 border-y border-slate-100 relative">
                <div className="max-w-5xl mx-auto">
                    {/* Title */}
                    <div className="text-center mb-16 space-y-4 relative z-10">
                        <h3 className="text-3xl font-bold tracking-tight text-slate-900">Pourquoi choisir Managix RH ?</h3>
                        <p className="text-slate-500 text-sm max-w-md mx-auto">
                            Rejoignez l'ère de la gestion automatisée. Une infrastructure robuste qui garantit fiabilité et efficacité.
                        </p>
                    </div>

                    {/* Statistics grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
                        <div className="bg-white border border-slate-100 p-6 rounded-2xl text-center space-y-2 shadow-sm">
                            <span className="text-3xl md:text-4xl font-extrabold text-blue-600 block">40%</span>
                            <p className="text-slate-500 text-xs md:text-sm">de temps gagné sur la validation des congés</p>
                        </div>
                        <div className="bg-white border border-slate-100 p-6 rounded-2xl text-center space-y-2 shadow-sm">
                            <span className="text-3xl md:text-4xl font-extrabold text-blue-600 block">3x</span>
                            <p className="text-slate-500 text-xs md:text-sm">plus de précision sur le suivi des heures</p>
                        </div>
                        <div className="bg-white border border-slate-100 p-6 rounded-2xl text-center space-y-2 shadow-sm">
                            <span className="text-3xl md:text-4xl font-extrabold text-blue-600 block">100%</span>
                            <p className="text-slate-500 text-xs md:text-sm">local, sécurisé et respectueux de la vie privée</p>
                        </div>
                        <div className="bg-white border border-slate-100 p-6 rounded-2xl text-center space-y-2 shadow-sm">
                            <span className="text-3xl md:text-4xl font-extrabold text-blue-600 block">5k+</span>
                            <p className="text-slate-500 text-xs md:text-sm">fiches de présence suivies chaque mois</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Steps Section ── */}
            <section id="steps" className="py-24 px-6 relative">
                <div className="max-w-5xl mx-auto">
                    {/* Title */}
                    <div className="text-center mb-16 space-y-4">
                        <h2 className="text-xs uppercase font-semibold text-blue-600 tracking-wider">Installation simple</h2>
                        <h3 className="text-3xl font-bold tracking-tight text-slate-900">Démarrage en 3 étapes faciles</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Step 1 */}
                        <div className="bg-white border border-slate-150 p-8 rounded-2xl relative space-y-4 shadow-sm hover:shadow-md transition">
                            <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-sm">
                                01
                            </div>
                            <h4 className="font-semibold text-slate-900 text-lg">Initialisation de l'Admin</h4>
                            <p className="text-slate-500 text-sm leading-relaxed">
                                Accédez à l'écran de configuration initial pour renseigner vos coordonnées et créer le premier compte administrateur.
                            </p>
                        </div>
                        {/* Step 2 */}
                        <div className="bg-white border border-slate-150 p-8 rounded-2xl relative space-y-4 shadow-sm hover:shadow-md transition">
                            <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-sm">
                                02
                            </div>
                            <h4 className="font-semibold text-slate-900 text-lg">Inscription des Employés</h4>
                            <p className="text-slate-500 text-sm leading-relaxed">
                                Les employés soumettent leur demande de compte avec mot de passe et valident instantanément leur e-mail par OTP.
                            </p>
                        </div>
                        {/* Step 3 */}
                        <div className="bg-white border border-slate-150 p-8 rounded-2xl relative space-y-4 shadow-sm hover:shadow-md transition">
                            <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-sm">
                                03
                            </div>
                            <h4 className="font-semibold text-slate-900 text-lg">Validation et Pointage</h4>
                            <p className="text-slate-500 text-sm leading-relaxed">
                                L'administrateur valide la fiche. L'employé peut directement commencer à pointer et soumettre ses demandes de congé.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Call To Action ── */}
            <section className="py-20 px-6 text-center bg-gradient-to-b from-white to-blue-50/30 border-t border-slate-100 relative">
                <div className="max-w-2xl mx-auto space-y-8 relative z-10">
                    <h3 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">Prêt à transformer la gestion RH ?</h3>
                    <p className="text-slate-500 text-sm md:text-base leading-relaxed">
                        Configurez votre portail et permettez à vos collaborateurs de pointer de manière fluide en quelques instants.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link 
                            to="/register" 
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-sm font-semibold transition text-white shadow-lg shadow-blue-500/10"
                        >
                            Essayer gratuitement
                        </Link>
                        <Link 
                            to="/setup" 
                            className="px-6 py-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium transition text-slate-700 shadow-sm"
                        >
                            Lancer l'installation admin
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer className="border-t border-slate-100 bg-slate-50/50 py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-slate-500 text-sm">
                    {/* Brand */}
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xs text-white">
                            M
                        </div>
                        <span className="font-semibold text-slate-900 tracking-tight text-base">Managix RH</span>
                    </div>

                    {/* Links */}
                    <div className="flex items-center gap-6">
                        <a href="#features" className="hover:text-blue-600 transition">Fonctionnalités</a>
                        <a href="#stats" className="hover:text-blue-600 transition">Statistiques</a>
                        <Link to="/setup" className="hover:text-blue-600 transition">Installation</Link>
                        <Link to="/login/admin" className="hover:text-blue-600 transition">Admin</Link>
                    </div>

                    {/* Copy */}
                    <p className="text-xs">
                        © {new Date().getFullYear()} Managix RH. Tous droits réservés.
                    </p>
                </div>
            </footer>

        </div>
    );
}
