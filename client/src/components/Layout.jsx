import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const sidebarVariants = {
        open: { x: 0, width: '280px', transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
        closed: { x: 0, width: '80px', transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
        mobileOpen: { x: 0, transition: { duration: 0.3, ease: 'easeOut' } },
        mobileClosed: { x: '-100%', transition: { duration: 0.3, ease: 'easeIn' } }
    };

    const links = [
        { to: "/dashboard", icon: "dashboard", label: "Dashboard" },
        { to: "/bins", icon: "recycling", label: "Smart Units" },
        ...(user?.role === 'Admin' || user?.role === 'Driver' ? [{ to: "/map", icon: "map", label: "Eco Route" }] : []),
        ...(user?.role === 'Admin' ? [{ to: "/analytics", icon: "bar_chart", label: "Intelligence" }] : [])
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-deep-black font-display antialiased">
            {/* Mobile Header */}
            <header className="lg:hidden fixed top-0 w-full z-[60] glass-container border-b border-white/5 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-neon-green p-1.5 rounded-lg">
                        <span className="material-symbols-outlined text-deep-black text-lg font-bold">bolt</span>
                    </div>
                    <span className="font-bold text-white tracking-widest text-sm uppercase">ECOSYNC</span>
                </div>
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-neon-green"
                >
                    <span className="material-symbols-outlined">{isMobileMenuOpen ? 'close' : 'menu'}</span>
                </button>
            </header>

            {/* Backdrop for mobile */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="lg:hidden fixed inset-0 z-[55] bg-black/60 backdrop-blur-sm"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={window.innerWidth < 1024
                    ? (isMobileMenuOpen ? "mobileOpen" : "mobileClosed")
                    : (isSidebarOpen ? "open" : "closed")
                }
                variants={sidebarVariants}
                className={`fixed lg:relative z-[60] lg:z-50 flex flex-col h-full glass-container border-r border-neon-green/15 ${!isMobileMenuOpen && 'hidden lg:flex'}`}
            >
                {/* Branding (Desktop) */}
                <div className="p-8 hidden lg:flex items-center gap-3 overflow-hidden whitespace-nowrap">
                    <div className="bg-neon-green p-2 rounded-lg neon-glow flex-shrink-0">
                        <span className="material-symbols-outlined text-deep-black font-bold">bolt</span>
                    </div>
                    {isSidebarOpen && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col"
                        >
                            <h1 className="font-bold text-lg leading-tight tracking-wider text-white uppercase mb-0">ECO<span className="text-neon-green">SYNC</span></h1>
                            <p className="text-[9px] text-neon-green/60 font-bold uppercase tracking-[0.2em]">Protocol v4.0</p>
                        </motion.div>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto pt-20 lg:pt-4">
                    {links.map((link) => (
                        <SidebarLink
                            key={link.to}
                            to={link.to}
                            icon={link.icon}
                            label={link.label}
                            active={location.pathname === link.to}
                            isOpen={isSidebarOpen}
                            onClick={() => setIsMobileMenuOpen(false)}
                        />
                    ))}
                </nav>

                {/* User / Footer Section */}
                <div className="p-4 border-t border-neon-green/10">
                    <div className={`p-4 rounded-xl flex items-center gap-3 relative overflow-hidden transition-all bg-charcoal/40 border border-white/5`}>
                        <div className="w-10 h-10 rounded-full border-2 border-neon-green neon-glow flex-shrink-0 flex items-center justify-center bg-black">
                            <span className="material-symbols-outlined text-neon-green text-xl">person</span>
                        </div>
                        {(isSidebarOpen || window.innerWidth < 1024) && (
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-white truncate">{user?.name || 'User Node'}</p>
                                <p className="text-[10px] uppercase text-neon-green/60 font-bold tracking-widest">{user?.role || 'Citizen'}</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 space-y-2">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all font-bold text-xs uppercase tracking-widest group"
                        >
                            <span className="material-symbols-outlined group-hover:rotate-12 transition-transform">logout</span>
                            {(isSidebarOpen || window.innerWidth < 1024) && <span>Disconnect</span>}
                        </button>

                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="hidden lg:flex w-full items-center justify-center p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all text-white/50"
                        >
                            <span className="material-symbols-outlined text-xl">
                                {isSidebarOpen ? 'keyboard_double_arrow_left' : 'keyboard_double_arrow_right'}
                            </span>
                        </button>
                    </div>
                </div>
            </motion.aside>

            {/* Main Content Area */}
            <main className="flex-1 relative overflow-y-auto bg-deep-black pt-20 lg:pt-0">
                {/* Background Grid/Noise Effect */}
                <div className="absolute inset-0 pointer-events-none opacity-5">
                    <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                </div>
                <div className="relative z-10 w-full min-h-full">
                    {children}
                </div>
            </main>
        </div>
    );
};

const SidebarLink = ({ icon, label, to, active, isOpen, onClick }) => (
    <Link to={to} onClick={onClick} className="block text-decoration-none group">
        <div className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 border ${active
            ? 'bg-neon-green/10 border-neon-green/30 text-neon-green shadow-[0_0_15px_rgba(57,255,20,0.1)]'
            : 'border-transparent text-white/50 hover:bg-white/5 hover:text-white'
            }`}>
            <span className={`material-symbols-outlined text-2xl transition-all ${active ? 'neon-text-glow scale-110' : 'group-hover:text-neon-green'}`}>
                {icon}
            </span>
            {(isOpen || window.innerWidth < 1024) && (
                <span className={`text-sm tracking-widest uppercase transition-all font-bold`}>
                    {label}
                </span>
            )}
        </div>
    </Link>
);

export default Layout;
