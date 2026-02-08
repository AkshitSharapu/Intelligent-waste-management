import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '', role: 'citizen' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await axios.post(`${API_URL}/api/auth/login`, {
                email: formData.email,
                password: formData.password
                // role is chosen in UI but backend currently derives it from user account
            });
            login(res.data.token, res.data.user);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication Protocol Failed. Verify Neural Key.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-neon-city">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#050a06_100%)] pointer-events-none"></div>
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
                <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] bg-neon-green/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[10%] right-[20%] w-[600px] h-[600px] bg-neon-green/5 rounded-full blur-[150px]"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="w-full max-w-[480px] px-6 py-12 z-10"
            >
                <div className="glass-container rounded-3xl p-8 md:p-10 neon-border-glow relative overflow-hidden">
                    <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[linear-gradient(45deg,transparent_45%,rgba(57,255,20,0.05)_50%,transparent_55%)] pointer-events-none"></div>

                    <div className="flex flex-col items-center mb-10 relative">
                        <motion.div
                            animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="w-16 h-16 bg-transparent border-2 border-neon-green rounded-xl flex items-center justify-center mb-6 shadow-[0_0_15px_rgba(57,255,20,0.4)]"
                        >
                            <span className="material-symbols-outlined text-neon-green text-4xl neon-text-glow">biotech</span>
                        </motion.div>
                        <div className="text-center">
                            <h2 className="text-neon-green font-bold tracking-[0.3em] uppercase text-[10px] mb-3 neon-text-glow">SWACHH BHARAT PROTOCOL v2.0</h2>
                            <h1 className="text-4xl font-bold tracking-tight mb-2 text-white">नमस्ते <span className="text-neon-green opacity-50">•</span> NAMASTE</h1>
                            <p className="text-sage-dim text-sm font-medium">Accessing Intelligent Grid Management</p>
                        </div>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl mb-6 text-xs font-bold uppercase tracking-wider text-center"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Role Selector */}
                    <div className="flex p-1 bg-black/60 rounded-xl mb-8 border border-white/5">
                        {['citizen', 'operator', 'command'].map((role) => (
                            <label key={role} className="flex-1">
                                <input
                                    className="hidden peer"
                                    name="role"
                                    type="radio"
                                    checked={formData.role === role}
                                    onChange={() => setFormData({ ...formData, role })}
                                />
                                <div className="flex items-center justify-center py-2.5 rounded-lg cursor-pointer text-[10px] font-bold uppercase tracking-wider transition-all peer-checked:bg-neon-green peer-checked:text-dark-bg text-white/50 hover:text-white">
                                    {role === 'command' ? 'Admin' : role.charAt(0).toUpperCase() + role.slice(1)}
                                </div>
                            </label>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-neon-green/70 ml-1">Digital Identity / Aadhaar</label>
                            <div className="relative">
                                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-neon-green/40 text-xl font-light">fingerprint</span>
                                <input
                                    className="w-full pl-12 pr-4 py-4 rounded-xl neon-input text-white outline-none placeholder:text-white/20 text-sm"
                                    placeholder="UIDAI Link / Email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-neon-green/70">Secure Neural Key</label>
                                <button type="button" className="text-[10px] font-bold text-neon-green/50 hover:text-neon-green uppercase tracking-widest transition-all">Lost Key?</button>
                            </div>
                            <div className="relative">
                                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-neon-green/40 text-xl">security</span>
                                <input
                                    className="w-full pl-12 pr-12 py-4 rounded-xl neon-input text-white outline-none placeholder:text-white/20 text-sm"
                                    placeholder="••••••••"
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-neon-green transition-colors"
                                >
                                    <span className="material-symbols-outlined text-xl">{showPassword ? 'visibility_off' : 'visibility'}</span>
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 ml-1">
                            <div className="relative flex items-center">
                                <input className="peer appearance-none w-4 h-4 border border-neon-green/30 rounded bg-black/50 checked:bg-neon-green cursor-pointer transition-all" id="remember" type="checkbox" />
                                <span className="material-symbols-outlined absolute text-[12px] text-dark-bg pointer-events-none opacity-0 peer-checked:opacity-100 left-0.5">check</span>
                            </div>
                            <label className="text-xs text-white/50 font-medium cursor-pointer hover:text-white transition-colors" htmlFor="remember">Maintain Session Connection</label>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-4 neon-btn font-black rounded-xl flex items-center justify-center gap-3 mt-4 disabled:opacity-50"
                            type="submit"
                            disabled={loading}
                        >
                            <span className="text-sm">{loading ? 'Initializing...' : 'Initialize Authentication'}</span>
                            <span className={`material-symbols-outlined text-xl ${loading ? 'animate-spin' : ''}`}>
                                {loading ? 'progress_activity' : 'sensors'}
                            </span>
                        </motion.button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-[11px] text-white/40 uppercase tracking-widest font-bold">
                            Not in the registry?
                            <Link to="/signup" className="text-neon-green hover:underline decoration-2 underline-offset-4 ml-2 uppercase">Register Link</Link>
                        </p>
                    </div>
                </div>

                <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4 text-[9px] text-white/30 uppercase tracking-[0.3em] font-black">
                    <a className="hover:text-neon-green transition-colors flex items-center gap-2" href="#"><span className="w-1 h-1 bg-neon-green rounded-full"></span>Node Status</a>
                    <a className="hover:text-neon-green transition-colors flex items-center gap-2" href="#"><span className="w-1 h-1 bg-neon-green rounded-full"></span>Protocol Privacy</a>
                    <a className="hover:text-neon-green transition-colors flex items-center gap-2" href="#"><span className="w-1 h-1 bg-neon-green rounded-full"></span>Grid Support</a>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
