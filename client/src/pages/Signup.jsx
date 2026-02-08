import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Citizen',
        location: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await axios.post(`${API_URL}/api/auth/register`, formData);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Initialization Failed. Registry Entry Error.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="font-display min-h-screen flex flex-col relative bg-deep-black overflow-hidden">
            {/* Background Mesh/Effects */}
            <div className="fixed inset-0 z-0">
                <div className="absolute inset-0 bg-[#020617] opacity-80"></div>
                <div className="absolute inset-0 bg-[radial-gradient(at_0%_0%,rgba(13,242,89,0.15)_0px,transparent_50%),radial-gradient(at_100%100%,rgba(13,242,89,0.1)_0px,transparent_50%)]"></div>
                <img
                    alt="Futuristic city"
                    className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD_rGjUikUhB17CWmk2fkFrkSkBhStjfbR-mk-0WSulTFgykjNrST0LL-8Y_AmrzKIdQFVGyb4ky88ETSKatdWKw1CGt7SYsQHsfgYx6T8LLkCFr8DZKElStO9AG7GNKLSyqIjSWI0ACD7hxdiaQRPcw_0rbf20Vc3iymt6LbgNc0LUHR4rIF6CplA9GBqzvTG_I0377awb5ERftLSvrxALKLq0pBV3QCbQdQJZbhKXR4eV6UATH-DV1gD49VIbcuelNJ1tNqb4mYl2"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-transparent to-dark-bg"></div>
            </div>

            <header className="fixed top-0 w-full z-50 flex items-center justify-between px-6 py-4 lg:px-20 bg-dark-bg/40 backdrop-blur-md border-b border-primary/10">
                <div className="flex items-center gap-3">
                    <div className="bg-primary/20 p-1.5 lg:p-2 rounded-lg border border-primary/40 shadow-lg">
                        <span className="material-symbols-outlined text-primary font-bold text-xl lg:text-2xl">recycling</span>
                    </div>
                    <h1 className="text-xl lg:text-2xl font-bold text-white tracking-tighter uppercase mb-0">Eco<span className="text-primary">Waste</span></h1>
                </div>
                <Link to="/login" className="bg-primary/10 hover:bg-primary/20 border border-primary/40 px-4 lg:px-6 py-2 rounded-sm text-[10px] lg:text-xs font-bold text-primary transition-all tracking-widest uppercase shadow-md">
                    Login
                </Link>
            </header>

            <main className="flex-grow flex items-center justify-center relative z-10 px-4 pt-32 pb-16">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-container w-full max-w-xl p-8 md:p-12 rounded-sm relative overflow-hidden"
                    style={{ background: 'rgba(2, 6, 23, 0.8)' }}
                >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent"></div>

                    <div className="mb-10 text-left">
                        <div className="inline-block px-3 py-1 bg-primary/10 border border-primary/20 rounded-full mb-4">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">New Entity Registration</span>
                        </div>
                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tighter bg-none -webkit-text-fill-color-current">JOIN THE <span className="text-primary">CORE</span></h2>
                        <p className="text-slate-400 font-medium max-w-md">Initialize your profile to gain access to the intelligent waste management network.</p>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg mb-6 text-xs font-bold uppercase tracking-widest text-center"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2 text-left">
                                <label className="text-[10px] font-bold text-primary/70 uppercase tracking-widest ml-1 text-left">Full Name</label>
                                <div className="relative group neon-border-glow rounded-lg border border-white/10 overflow-hidden transition-all bg-dark-bg/60">
                                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors text-xl">person</span>
                                    <input
                                        className="w-full bg-transparent border-none py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:ring-0 transition-all text-sm outline-none"
                                        placeholder="ID: USERNAME"
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2 text-left">
                                <label className="text-[10px] font-bold text-primary/70 uppercase tracking-widest ml-1">Digital Identity</label>
                                <div className="relative group neon-border-glow rounded-lg border border-white/10 overflow-hidden transition-all bg-dark-bg/60">
                                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors text-xl">alternate_email</span>
                                    <input
                                        className="w-full bg-transparent border-none py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:ring-0 transition-all text-sm outline-none"
                                        placeholder="USER@NETWORK.IN"
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2 text-left">
                                <label className="text-[10px] font-bold text-primary/70 uppercase tracking-widest ml-1">Secure Neural Key</label>
                                <div className="relative group neon-border-glow rounded-lg border border-white/10 overflow-hidden transition-all bg-dark-bg/60">
                                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors text-xl">security</span>
                                    <input
                                        className="w-full bg-transparent border-none py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:ring-0 transition-all text-sm outline-none"
                                        placeholder="••••••••"
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2 text-left">
                                <label className="text-[10px] font-bold text-primary/70 uppercase tracking-widest ml-1">Sector / Location</label>
                                <div className="relative group neon-border-glow rounded-lg border border-white/10 overflow-hidden transition-all bg-dark-bg/60">
                                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors text-xl">map</span>
                                    <input
                                        className="w-full bg-transparent border-none py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:ring-0 transition-all text-sm outline-none"
                                        placeholder="AREA CODE / HUB"
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 text-left">
                            <label className="text-[10px] font-bold text-primary/70 uppercase tracking-widest ml-1">Access Level Assignment</label>
                            <div className="grid grid-cols-3 gap-4">
                                {['Citizen', 'Driver', 'Admin'].map(role => (
                                    <label key={role} className="cursor-pointer">
                                        <input
                                            className="peer hidden"
                                            name="role"
                                            type="radio"
                                            checked={formData.role === role}
                                            onChange={() => setFormData({ ...formData, role })}
                                        />
                                        <div className="flex flex-col items-center justify-center p-4 border border-white/10 rounded-lg bg-dark-bg/60 peer-checked:border-primary peer-checked:bg-primary/5 transition-all hover:border-primary/40 group">
                                            <span className="material-symbols-outlined text-slate-500 peer-checked:text-primary group-hover:text-primary/70 mb-2 text-3xl font-light">
                                                {role === 'Citizen' ? 'account_circle' : role === 'Driver' ? 'sensors' : 'terminal'}
                                            </span>
                                            <span className="text-[10px] font-bold text-slate-400 peer-checked:text-white uppercase tracking-tighter">{role}</span>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="group w-full bg-primary text-black font-black text-xs py-5 rounded-sm shadow-[0_0_20px_rgba(13,242,89,0.4)] hover:shadow-[0_0_30px_rgba(13,242,89,0.6)] disabled:opacity-50 transition-all flex items-center justify-center gap-3 mt-6 uppercase tracking-[0.3em]"
                            type="submit"
                            disabled={loading}
                        >
                            <span>{loading ? 'Initializing...' : 'Authorize Account Creation'}</span>
                            <span className={`material-symbols-outlined text-black font-bold group-hover:translate-x-1 transition-transform ${loading ? 'animate-spin' : ''}`}>
                                {loading ? 'progress_activity' : 'bolt'}
                            </span>
                        </motion.button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-white/5 text-center">
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                            Existing unit?
                            <Link to="/login" className="text-primary hover:text-white transition-colors ml-2">Re-authenticate Here</Link>
                        </p>
                    </div>
                </motion.div>
            </main>

            <div className="fixed bottom-8 left-8 z-50 pointer-events-none hidden lg:block">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-[1px] bg-primary/40"></div>
                    <span className="text-[10px] font-bold text-primary/40 uppercase tracking-[0.4em]">Integrated Intelligence v4.0</span>
                </div>
            </div>
        </div>
    );
};

export default Signup;
