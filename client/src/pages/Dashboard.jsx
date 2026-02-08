import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const Dashboard = () => {
    const { user } = useAuth();
    const [bins, setBins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [auditLogs, setAuditLogs] = useState([]);
    const [citizens, setCitizens] = useState([]);
    const [drivers, setDrivers] = useState([]);

    const fetchData = async () => {
        try {
            const [binsRes, logsRes, citizensRes, driversRes] = await Promise.all([
                axios.get(`${API_URL}/api/bins`),
                user?.role === 'Admin' ? axios.get(`${API_URL}/api/bins/logs`) : Promise.resolve({ data: [] }),
                user?.role === 'Admin' ? axios.get(`${API_URL}/api/auth/citizens`) : Promise.resolve({ data: [] }),
                user?.role === 'Admin' ? axios.get(`${API_URL}/api/auth/drivers`) : Promise.resolve({ data: [] })
            ]);
            setBins(binsRes.data);
            setAuditLogs(logsRes.data);
            setCitizens(citizensRes.data);
            setDrivers(driversRes.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 10000);
        return () => clearInterval(interval);
    }, [user?.role]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh] text-neon-green">
            <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-5xl animate-spin">refresh</span>
                <p className="font-bold tracking-widest uppercase text-xs">Synchronizing Core...</p>
            </div>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 lg:p-10"
        >
            <div className="glass-container p-10 rounded-3xl text-center">
                <h1 className="text-3xl font-black text-white uppercase tracking-widest mb-4">Core System Active</h1>
                <p className="text-neon-green font-bold">Diagnostics in progress... Base Protocol Loaded.</p>
                <p className="text-white/40 mt-4 text-xs">If you see this, the main Dashboard container is rendering correctly.</p>
            </div>
            {/* 
            {user?.role === 'Admin' && <AdminDashboard bins={bins} auditLogs={auditLogs} citizens={citizens} drivers={drivers} />}
            {(user?.role === 'Driver' || user?.role === 'operator') && <DriverDashboard user={user} bins={bins} />}
            {user?.role === 'Citizen' && <CitizenDashboard user={user} bins={bins} />}
            */}
        </motion.div>
    );
};

/* --- ADMIN DASHBOARD --- */
const AdminDashboard = ({ bins, auditLogs, citizens, drivers }) => {
    const { showToast } = useToast();
    const criticalBins = bins.filter(b => b.fillLevel >= 85).length;
    const totalWaste = bins.reduce((acc, b) => acc + (b.fillLevel * 0.5), 0).toFixed(1); // Mock calculation

    return (
        <div className="space-y-6 lg:space-y-10">
            {/* Header / Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                <StatCard icon="analytics" label="Active Units" value={bins.length} trend="+2 NEW" onClick={() => showToast(`Syncing ${bins.length} active units...`, 'info')} />
                <StatCard icon="emergency" label="Critical Alerts" value={criticalBins} trend="HIGH PRIORITY" color="text-red-500" onClick={() => showToast(`${criticalBins} units requiring immediate attention!`, 'error')} />
                <StatCard icon="group" label="Registered Nodes" value={citizens.length + drivers.length} trend="Total Network" onClick={() => showToast('Network connectivity: 100% stable.', 'success')} />
                <StatCard icon="monitoring" label="Tonnage Index" value={totalWaste} trend="KG COLLECTED" color="text-neon-green" onClick={() => showToast(`Total processed waste: ${totalWaste}kg`, 'info')} />
            </div>

            {/* Main Area */}
            <div className="grid grid-cols-12 gap-6 lg:gap-8">
                {/* Activity Feed */}
                <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
                    <div className="glass-container rounded-3xl p-6 lg:p-8 border border-white/5">
                        <div className="flex items-center justify-between mb-6 lg:mb-8">
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-neon-green">bolt</span>
                                <h3 className="text-lg lg:text-xl font-bold uppercase tracking-tight text-white">Live Operations Feed</h3>
                            </div>
                            <span className="text-[10px] font-bold text-neon-green/60 uppercase tracking-widest animate-pulse hidden sm:block">Real-time Stream</span>
                        </div>

                        <div className="space-y-4">
                            {auditLogs.slice(0, 6).map((log, i) => (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    key={log._id || i}
                                    className="flex items-center gap-3 lg:gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-neon-green/5 hover:border-neon-green/20 transition-all group cursor-pointer"
                                    onClick={() => showToast(`Log Event ID: ${log._id || 'SYS-LOG-' + i}`, 'info')}
                                >
                                    <div className="w-10 h-10 rounded-full bg-neon-green/10 flex items-center justify-center text-neon-green border border-neon-green/20 flex-shrink-0">
                                        <span className="material-symbols-outlined text-xl">
                                            {log.wasteType === 'Organic' ? 'park' : log.wasteType === 'Plastic' ? 'shopping_bag' : 'restore_from_trash'}
                                        </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs lg:text-sm font-bold text-white group-hover:text-neon-green transition-colors truncate">
                                            {log.userName} <span className="text-white/40 font-medium">processed</span> {log.amount}kg {log.wasteType}
                                        </p>
                                        <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold truncate">
                                            ID: {log.binId} • {new Date(log.timestamp).toLocaleTimeString()}
                                        </p>
                                    </div>
                                    <div className="text-right hidden sm:block">
                                        <span className="text-[10px] font-bold text-neon-green px-3 py-1 rounded-full bg-neon-green/10 border border-neon-green/20 uppercase tracking-tighter">Verified</span>
                                    </div>
                                </motion.div>
                            ))}
                            {auditLogs.length === 0 && (
                                <div className="p-8 text-center text-white/20 uppercase tracking-widest font-bold text-xs">Waiting for incoming transmission...</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar Directory */}
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-6 lg:gap-8">
                    {/* Citizens Directory */}
                    <div className="glass-container rounded-3xl p-6 lg:p-8 border border-white/5">
                        <h4 className="text-xs lg:text-sm font-bold uppercase tracking-widest text-white/60 mb-6 flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">groups</span> Citizen Nodes
                        </h4>
                        <div className="space-y-4 max-h-[300px] lg:max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {citizens.map((citizen, i) => (
                                <div
                                    key={citizen._id || i}
                                    onClick={() => showToast(`User Node: ${citizen.name} | Sector: ${citizen.location || ' Hyderabad'}`, 'info')}
                                    className="flex items-center gap-4 p-3 hover:bg-white/5 rounded-2xl transition-all group cursor-pointer"
                                >
                                    <div className="w-10 h-10 rounded-full bg-charcoal border border-white/10 flex items-center justify-center text-white/60 group-hover:border-neon-green group-hover:text-neon-green transition-all flex-shrink-0">
                                        {citizen.name?.charAt(0) || 'U'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-white truncate">{citizen.name}</p>
                                        <p className="text-[10px] text-white/40 truncate">{citizen.location || 'Unknown Sector'}</p>
                                    </div>
                                    <div className="size-2 rounded-full bg-neon-green/40 shadow-[0_0_8px_rgba(57,255,20,0.4)] flex-shrink-0"></div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Driver Directory */}
                    <div className="glass-container rounded-3xl p-6 lg:p-8 border border-white/5 bg-gradient-to-br from-neon-green/5 to-transparent">
                        <h4 className="text-xs lg:text-sm font-bold uppercase tracking-widest text-white/60 mb-6 flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">sensors</span> Response Units
                        </h4>
                        <div className="space-y-4 max-h-[300px] lg:max-h-none overflow-y-auto pr-2 custom-scrollbar">
                            {drivers.map((driver, i) => (
                                <div
                                    key={driver._id || i}
                                    onClick={() => showToast(`Response Unit: ${driver.name} | Protocol active.`, 'success')}
                                    className="flex items-center gap-4 p-4 bg-black/40 rounded-2xl border border-neon-green/20 group hover:border-neon-green transition-all cursor-pointer"
                                >
                                    <div className="w-10 h-10 rounded-full bg-neon-green text-deep-black flex items-center justify-center text-sm font-black flex-shrink-0">
                                        DR
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-white tracking-widest uppercase truncate">{driver.name}</p>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="size-1.5 rounded-full bg-neon-green animate-pulse"></span>
                                            <p className="text-[10px] font-bold text-neon-green/70">ACTIVE DUTY</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {drivers.length === 0 && (
                                <div className="text-center p-4 text-white/20 uppercase tracking-widest text-[10px] font-bold">No units deployed</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* --- CITIZEN DASHBOARD --- */
const CitizenDashboard = ({ user, bins }) => {
    const { showToast } = useToast();
    const [isRechargeOpen, setIsRechargeOpen] = useState(false);
    const [isConvertOpen, setIsConvertOpen] = useState(false);
    const [rechargeAmount, setRechargeAmount] = useState('500');

    const myWaste = 842; // Mock wallet balance
    const currentBin = bins[0] || { binId: 'B-602', fillLevel: 48, location: { address: 'Warasiguda, Hyderabad' } };

    const handleRecharge = (e) => {
        e.preventDefault();
        showToast(`Requesting node recharge: ₹${rechargeAmount}. Processing...`, 'info');
        setTimeout(() => {
            showToast(`Node successfully recharged! New balance available.`, 'success');
            setIsRechargeOpen(false);
        }, 2000);
    };

    const handleConvert = () => {
        showToast('Converting credits to city utility tokens...', 'info');
        setTimeout(() => {
            showToast('Conversion complete! Check your utility portal.', 'success');
            setIsConvertOpen(false);
        }, 1500);
    };

    return (
        <div className="grid grid-cols-12 gap-6 lg:gap-8">
            {/* Main Content */}
            <div className="col-span-12 lg:col-span-8 space-y-6 lg:space-y-8">
                {/* Hero Bin visualization */}
                <div className="glass-container rounded-[2rem] h-[400px] lg:h-[550px] relative overflow-hidden neighborhood-bg border border-white/10 group">
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-deep-black/20 to-deep-black"></div>

                    {/* Top Info */}
                    <div className="absolute top-6 left-6 lg:top-10 lg:left-10 z-10">
                        <div className="flex items-center gap-2 lg:gap-3 mb-1 lg:mb-2">
                            <span className="material-symbols-outlined text-neon-green neon-text-glow text-xl lg:text-2xl">sensors</span>
                            <h2 className="text-xl lg:text-3xl font-bold tracking-tight text-white uppercase font-display">Smart Unit <span className="text-neon-green opacity-50 text-base lg:text-xl">v4.0</span></h2>
                        </div>
                        <p className="text-white/40 text-[10px] lg:text-sm font-medium tracking-widest uppercase truncate max-w-[200px] lg:max-w-none">{currentBin.location?.address || 'Detecting Location...'}</p>
                    </div>

                    <div className="absolute top-6 right-6 lg:top-10 lg:right-10 z-10 hidden sm:block">
                        <div className="px-4 py-1.5 lg:px-5 lg:py-2 bg-neon-green/10 border border-neon-green/40 rounded-full text-[8px] lg:text-[10px] font-bold text-neon-green flex items-center gap-2 backdrop-blur-xl">
                            <span className="relative flex h-1.5 w-1.5 lg:h-2 lg:w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 lg:h-2 lg:w-2 bg-neon-green"></span>
                            </span>
                            CORE ONLINE
                        </div>
                    </div>

                    {/* Bin 3D-ish model */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-4 lg:pt-8">
                        <div className="relative w-32 h-44 lg:w-48 lg:h-64 bg-charcoal border-x-2 border-t-2 border-white/10 rounded-t-3xl rounded-b-xl shadow-[0_0_40px_rgba(0,0,0,1)] overflow-hidden group">
                            {/* Liquid Fill */}
                            <div
                                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-neon-green/40 to-neon-green/10 flex flex-col items-center justify-center transition-all duration-1000 border-t border-neon-green/50"
                                style={{ height: `${currentBin.fillLevel}%` }}
                            >
                                <div className="flex flex-col items-center justify-center scale-75 lg:scale-90">
                                    <span className="text-neon-green text-2xl lg:text-4xl font-black neon-text-glow font-display">{currentBin.fillLevel}%</span>
                                    <span className="text-[7px] lg:text-[8px] uppercase tracking-[0.2em] font-bold text-neon-green/80">Capacity</span>
                                </div>
                            </div>

                            {/* Scanning Laser */}
                            <div className="absolute top-0 left-0 right-0 h-1 bg-neon-green/30 blur-[1px] animate-pulse"></div>

                            {/* Inner scanner center */}
                            <div className="absolute top-4 lg:top-6 left-1/2 -translate-x-1/2 w-10 h-10 lg:w-12 lg:h-12 border border-white/5 rounded-2xl flex items-center justify-center">
                                <span className="material-symbols-outlined text-white/20 text-2xl lg:text-3xl">qr_code_scanner</span>
                            </div>
                        </div>
                        {/* Shadow underneath - now relative to bin */}
                        <div className="w-32 lg:w-48 h-4 lg:h-8 bg-neon-green/10 blur-[20px] lg:blur-[40px] rounded-full mt-3 lg:mt-5"></div>
                    </div>

                    {/* Bottom Stats */}
                    <div className="absolute bottom-4 left-4 right-4 lg:bottom-10 lg:left-10 lg:right-10 z-20 grid grid-cols-3 gap-2 lg:gap-6">
                        <MiniDataCard icon="set_meal" label="Wet" value="1.28 KG" />
                        <MiniDataCard icon="inventory_2" label="Dry" value="2.45 KG" />
                        <MiniDataCard icon="precision_manufacturing" label="Haz" value="0.00 KG" />
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="glass-container rounded-3xl p-6 lg:p-8 border-l-4 border-neon-green overflow-hidden relative group">
                    <div className="absolute -right-20 -top-20 size-64 bg-neon-green/5 blur-[80px] rounded-full group-hover:bg-neon-green/10 transition-all duration-700"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-6 lg:mb-8">
                            <span className="material-symbols-outlined text-neon-green">local_shipping</span>
                            <h3 className="text-xl lg:text-2xl font-bold uppercase tracking-tight text-white">Priority Collection</h3>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-4">
                            <CategoryBtn icon="desktop_windows" label="E-Waste" onClick={() => showToast('E-Waste collection scheduled for next Friday.', 'info')} />
                            <CategoryBtn icon="chair" label="Bulky" onClick={() => showToast('Bulky item pickup requires 24h notice.', 'info')} />
                            <CategoryBtn icon="newspaper" label="Paper" onClick={() => showToast('Paper recycling protocol active.', 'success')} />
                            <CategoryBtn icon="checkroom" label="Textiles" onClick={() => showToast('Textile drop-off points synced.', 'info')} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Sidebar Stats */}
            <div className="col-span-12 lg:col-span-4 space-y-6 lg:space-y-8">
                {/* Wallet / Eco Credits */}
                <div className="glass-container rounded-[2rem] p-6 lg:p-10 flex flex-col items-center text-center relative overflow-hidden h-fit">
                    <div className="absolute inset-0 bg-gradient-to-br from-neon-green/10 via-transparent to-transparent"></div>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-8 lg:mb-12 text-white/40">Network Asset Value</h3>

                    {/* Orb visualization */}
                    <motion.div
                        whileHover={{ rotate: 12, scale: 1.05 }}
                        className="size-40 lg:size-56 rounded-full orb-glow flex flex-col items-center justify-center text-deep-black cursor-pointer mb-8 lg:mb-12 transition-all duration-700"
                    >
                        <span className="text-[8px] lg:text-[10px] font-bold uppercase tracking-widest opacity-60 mb-0.5 lg:mb-1">Eco-Rupees</span>
                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl lg:text-5xl font-black tracking-tighter">{myWaste}</span>
                            <span className="text-lg lg:text-xl font-bold">₹</span>
                        </div>
                        <div className="mt-2 lg:mt-4 flex items-center gap-1 bg-black/20 px-2.5 py-1 lg:px-3 lg:py-1.5 rounded-full text-[8px] lg:text-[10px] font-bold">
                            <span className="material-symbols-outlined text-[10px] lg:text-xs">trending_up</span>
                            <span>+12 TODAY</span>
                        </div>
                    </motion.div>

                    <div className="w-full space-y-3 lg:space-y-4">
                        <button
                            onClick={() => setIsRechargeOpen(true)}
                            className="w-full py-4 lg:py-5 bg-white text-deep-black font-black uppercase text-[10px] lg:text-xs tracking-widest rounded-2xl hover:bg-neon-green transition-colors shadow-xl"
                        >
                            Recharge Node
                        </button>
                        <button
                            onClick={() => setIsConvertOpen(true)}
                            className="w-full py-4 lg:py-5 border border-white/10 hover:border-neon-green/50 text-white font-bold uppercase text-[10px] lg:text-xs tracking-widest rounded-2xl transition-all"
                        >
                            Convert Credits
                        </button>
                    </div>
                </div>

                {/* Modals */}
                <Modal
                    isOpen={isRechargeOpen}
                    onClose={() => setIsRechargeOpen(false)}
                    title="Node Recharge"
                    subtitle="Secure Financial Transmission"
                >
                    <form onSubmit={handleRecharge} className="space-y-6">
                        <div className="space-y-4">
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
                                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Amount</span>
                                <input
                                    type="number"
                                    value={rechargeAmount}
                                    onChange={(e) => setRechargeAmount(e.target.value)}
                                    className="bg-transparent text-right text-xl font-black text-neon-green outline-none w-24"
                                />
                                <span className="text-xl font-black text-white/40 ml-2">₹</span>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {['100', '500', '1000'].map(amt => (
                                    <button
                                        type="button"
                                        key={amt}
                                        onClick={() => setRechargeAmount(amt)}
                                        className={`py-3 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${rechargeAmount === amt ? 'bg-neon-green text-deep-black border-neon-green' : 'border-white/5 text-white/40 hover:border-white/20'}`}
                                    >
                                        ₹{amt}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <button type="submit" className="w-full py-5 bg-neon-green text-deep-black font-black uppercase text-[10px] tracking-widest rounded-2xl shadow-xl hover:scale-[1.02] transition-all">
                            Process Payment
                        </button>
                    </form>
                </Modal>

                <Modal
                    isOpen={isConvertOpen}
                    onClose={() => setIsConvertOpen(false)}
                    title="Asset Conversion"
                    subtitle="Utility Token Protocol"
                >
                    <div className="space-y-6">
                        <div className="p-6 bg-charcoal/60 rounded-3xl border border-white/5 text-center">
                            <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-4">You are converting</p>
                            <div className="flex items-center justify-center gap-3 mb-2">
                                <span className="text-3xl font-black text-white">{myWaste}</span>
                                <span className="text-lg font-bold text-white/40 uppercase">Credits</span>
                            </div>
                            <span className="material-symbols-outlined text-neon-green animate-bounce">expand_more</span>
                            <div className="flex items-center justify-center gap-3 mt-2">
                                <span className="text-3xl font-black text-neon-green">{(myWaste / 10).toFixed(0)}</span>
                                <span className="text-lg font-bold text-neon-green/60 uppercase">Tokens</span>
                            </div>
                        </div>
                        <button
                            onClick={handleConvert}
                            className="w-full py-5 bg-neon-green text-deep-black font-black uppercase text-[10px] tracking-widest rounded-2xl shadow-xl hover:scale-[1.02] transition-all"
                        >
                            Finalize Conversion
                        </button>
                    </div>
                </Modal>

                {/* Community Goal */}
                <div className="glass-container rounded-3xl p-6 lg:p-8 border border-white/5">
                    <div className="flex items-center gap-4 mb-6 lg:mb-8">
                        <div className="size-10 lg:size-12 bg-neon-green/10 text-neon-green rounded-2xl border border-neon-green/20 flex items-center justify-center">
                            <span className="material-symbols-outlined text-xl lg:text-2xl">forest</span>
                        </div>
                        <div>
                            <h4 className="text-xs lg:text-base font-bold text-white uppercase tracking-tight">Mission Green Hyd</h4>
                            <p className="text-[8px] lg:text-[10px] uppercase font-bold text-white/30 tracking-widest">Community Pulse</p>
                        </div>
                    </div>

                    <div className="space-y-3 lg:space-y-4">
                        <div className="flex justify-between items-end">
                            <span className="text-[10px] lg:text-xs font-bold text-white/70 tracking-tighter">7,420 / 10,000 Saplings</span>
                            <span className="text-neon-green font-black tracking-tighter text-sm lg:text-base">74%</span>
                        </div>
                        <div className="h-1.5 lg:h-2 w-full bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-neon-green shadow-[0_0_15px_#39FF14]" style={{ width: '74%' }}></div>
                        </div>
                    </div>
                </div>

                {/* Sector Leaderboard */}
                <div className="glass-container rounded-3xl p-6 lg:p-8 border border-white/5 lg:block hidden md:block">
                    <div className="flex items-center justify-between mb-6 lg:mb-8">
                        <h4 className="text-[10px] lg:text-sm font-bold text-white uppercase tracking-widest">Sector Elite</h4>
                        <span className="px-2 lg:px-3 py-1 bg-neon-green text-deep-black text-[8px] font-black rounded-full uppercase tracking-tighter">Top</span>
                    </div>
                    <div className="space-y-4 lg:space-y-6">
                        <LeaderboardItem rank="01" name="Rajesh S." score="1,240 ₹" />
                        <LeaderboardItem rank="04" name="Alex Node" score="842 ₹" active />
                        <LeaderboardItem rank="05" name="Priya K." score="810 ₹" />
                    </div>
                </div>
            </div>
        </div>
    );
};

/* --- DRIVER DASHBOARD --- */
const DriverDashboard = ({ user, bins }) => {
    const { showToast } = useToast();
    const activeBin = bins.find(b => b.maintenanceRequest) || bins[0] || { binId: 'B-902', fillLevel: 78 };

    const handleConfirmDisposal = () => {
        showToast(`Disposal confirmed for Unit #${activeBin.binId}. Transmission complete.`, 'success');
    };

    const handleTerminate = () => {
        showToast('Terminating operational session... Data synced.', 'warning');
    };

    return (
        <div className="flex flex-col lg:h-[calc(100vh-140px)] overflow-hidden lg:-m-10">
            {/* Split Screen Container */}
            <div className="flex flex-col lg:flex-row flex-1 relative min-h-0">

                {/* Map Overlay Area */}
                <div className="relative lg:absolute inset-0 z-0 h-[300px] lg:h-full w-full">
                    <div
                        className="w-full h-full bg-cover bg-center brightness-[0.3] contrast-[1.2] saturate-[0.8] grayscale-[0.5] hue-rotate-[140deg]"
                        style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAFD_dGMdg3e1Ezu2L4BQ1LBy4v0g9q3EKV7Y9LDvc8TSzn-RGuxZNfam8aiAB4kWjUYlpX7_zodeG_FQOSCA-6FnAvBCPUBskWWhzJzUPeUlWqCLrOJ6lzU3CFN8gnCqBbGOWW6VhG7-aFrAxt0SAakM2wimGLHShTLrwrrg95jkd5rFEiAc66d6vMfM9xf-F1MLLgKTCT5Zn5oM8KsQ-Dgg_u0Nq1ULaZVLNULbg0LS-zVsaT4hmPGXUzi8eT0pwBrrVfXLbwkQoy")' }}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-transparent to-deep-black/60 pointer-events-none"></div>

                    {/* Center / Navigation Visual (Mobile) */}
                    <div className="absolute inset-0 flex items-center justify-center lg:hidden pointer-events-none z-10">
                        <div className="glass-container px-4 py-2 rounded-xl border border-neon-green shadow-lg flex items-center gap-3 scale-90">
                            <span className="material-symbols-outlined text-neon-green text-2xl neon-text-glow">my_location</span>
                            <div className="text-left">
                                <p className="text-[8px] font-black text-neon-green uppercase mb-0.5">Navigating</p>
                                <p className="text-[10px] font-bold uppercase text-white truncate max-w-[120px]">Warasiguda Hub</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Left Panel: Route Intelligence */}
                <div className="w-full lg:w-[400px] p-6 lg:p-10 flex flex-col gap-6 z-10 pointer-events-auto bg-gradient-to-b lg:bg-gradient-to-r from-deep-black via-deep-black/95 lg:via-deep-black/80 to-transparent lg:overflow-y-auto custom-scrollbar relative">
                    <div className="mb-2 lg:mb-4">
                        <p className="text-neon-green font-bold uppercase tracking-[0.2em] text-[10px] lg:text-xs mb-1">Status: Operational</p>
                        <h2 className="text-2xl lg:text-3xl font-bold text-white uppercase tracking-tight leading-none">Intelligence</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:gap-4">
                        <DriverStatsCard label="Efficiency" value="14.2" unit="km/L" percent={75} icon="local_gas_station" onClick={() => showToast('Fuel efficiency within optimal range.', 'success')} />
                        <DriverStatsCard label="Remaining" value="12.4" unit="km" percent={40} icon="distance" onClick={() => showToast('Distance to depot: 12.4km.', 'info')} />
                    </div>

                    {/* Operational Queue */}
                    <div className="glass-container rounded-3xl border border-neon-green/20 overflow-hidden flex flex-col">
                        <div className="p-4 lg:p-5 border-b border-neon-green/10 flex items-center justify-between">
                            <h3 className="font-bold text-white uppercase tracking-wide text-[10px] lg:text-xs">Route Tasks</h3>
                            <span className="text-[8px] lg:text-[10px] bg-neon-green/20 text-neon-green px-2.5 py-1 rounded-full font-bold border border-neon-green/30 uppercase">4 Pending</span>
                        </div>
                        <div className="p-3 lg:p-4 space-y-3 lg:space-y-4 max-h-[300px] lg:max-h-none overflow-y-auto custom-scrollbar">
                            {bins.filter(b => b.maintenanceRequest || b.fillLevel > 70).slice(0, 5).map((bin, i) => (
                                <div
                                    key={bin.binId || i}
                                    onClick={() => showToast(`Setting destination: ${bin.binId}`, 'info')}
                                    className={`p-4 lg:p-5 rounded-2xl border transition-all cursor-pointer ${i === 0 ? 'bg-neon-green/5 border-neon-green/40 shadow-lg' : 'bg-black/40 border-white/5 hover:border-neon-green/20'}`}
                                >
                                    <div className="flex justify-between items-start mb-2 lg:mb-3">
                                        <div className="flex items-center gap-1.5 lg:gap-2">
                                            <div className={`size-1.5 lg:size-2 rounded-full ${i === 0 ? 'bg-neon-green animate-pulse' : 'bg-white/20'}`}></div>
                                            <p className={`text-[8px] lg:text-[10px] font-bold uppercase tracking-widest ${i === 0 ? 'text-neon-green' : 'text-white/40'}`}>{i === 0 ? 'Priority' : 'Queue'}</p>
                                        </div>
                                        <p className="text-[8px] lg:text-[10px] text-white/30 font-bold uppercase">{(i + 1) * 450}m</p>
                                    </div>
                                    <h4 className="font-bold text-white uppercase mb-2 lg:mb-2 text-xs lg:text-sm leading-tight truncate">{bin.location?.address || 'Municipal Hub'}</h4>
                                    <div className="flex items-center gap-2 lg:gap-3">
                                        <span className="material-symbols-outlined text-xs lg:text-sm text-neon-green/50">delete</span>
                                        <div className="flex-1 h-1 lg:h-1.5 bg-black rounded-full overflow-hidden">
                                            <div className="h-full bg-neon-green shadow-sm" style={{ width: `${bin.fillLevel}%` }}></div>
                                        </div>
                                        <span className="text-[8px] lg:text-[10px] font-bold text-white/50 tracking-tighter">{bin.fillLevel}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Center Navigation (Desktop Only) */}
                <div className="hidden lg:flex flex-1 items-center justify-center pointer-events-none z-10 relative">
                    <div className="glass-container px-5 py-3 rounded-2xl border border-neon-green shadow-[0_0_30px_rgba(57,255,20,0.3)] flex items-center gap-4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-5deg] animate-float">
                        <span className="material-symbols-outlined text-neon-green text-3xl neon-text-glow">my_location</span>
                        <div className="text-left whitespace-nowrap">
                            <p className="text-[9px] font-black text-neon-green uppercase mb-0.5">Current Navigation</p>
                            <p className="text-xs font-bold uppercase tracking-widest text-white leading-none">Saraswathi Nagar Rd</p>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Active Operations */}
                <div className="w-full lg:w-[380px] p-6 lg:p-10 flex flex-col gap-6 lg:gap-8 z-10 pointer-events-auto bg-gradient-to-t lg:bg-gradient-to-l from-deep-black via-deep-black/95 lg:via-deep-black/60 to-transparent relative">
                    {/* Turn Instruction */}
                    <div className="indian-sign-neon p-4 lg:p-6 rounded-3xl shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-3 opacity-10">
                            <span className="material-symbols-outlined text-5xl lg:text-7xl">navigation</span>
                        </div>
                        <p className="text-[8px] lg:text-[10px] font-bold uppercase tracking-widest text-neon-green/80 mb-2">Next Maneuver</p>
                        <div className="flex items-center gap-3 lg:gap-5">
                            <span className="material-symbols-outlined text-3xl lg:text-5xl font-bold text-neon-green neon-text-glow">turn_slight_right</span>
                            <div>
                                <p className="text-lg lg:text-2xl font-black leading-tight text-white font-display uppercase">Netaji Nagar</p>
                                <p className="text-[8px] lg:text-[10px] text-white/40 uppercase font-black tracking-widest">Target in 450m</p>
                            </div>
                        </div>
                    </div>

                    {/* Active Target Visual */}
                    <div className="glass-container p-6 lg:p-8 rounded-[2rem] border border-neon-green/30 shadow-2xl flex flex-col items-center gap-6 lg:gap-8 relative overflow-hidden group">
                        <div className="relative w-24 h-32 lg:w-32 lg:h-44 rounded-[2rem] border-4 border-neon-green/10 bg-black overflow-hidden shadow-inner flex items-end">
                            <div className="w-full absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 1px, #fff 1px, #fff 2px)', backgroundSize: '100% 2px' }}></div>
                            <div
                                className="w-full liquid-fill"
                                style={{ height: `${activeBin.fillLevel}%` }}
                            >
                                <div className="absolute top-0 left-0 right-0 h-4 bg-white/20 blur-[4px]"></div>
                            </div>
                            <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                                <span className="text-2xl lg:text-4xl font-black text-white drop-shadow-lg font-display">{activeBin.fillLevel}%</span>
                                <span className="text-[8px] lg:text-[9px] font-bold uppercase tracking-[0.3em] text-white/60">Level</span>
                            </div>
                        </div>

                        <div className="text-center">
                            <h4 className="font-bold text-white uppercase tracking-widest text-sm lg:text-lg">Unit #{activeBin.binId || 'B-902'}</h4>
                            <p className="text-[8px] lg:text-[10px] font-bold text-neon-green mt-1 text-center uppercase tracking-tighter opacity-70">Warasiguda Ops Center</p>
                        </div>

                        <button
                            onClick={handleConfirmDisposal}
                            className="w-full bg-neon-green text-deep-black font-black py-4 lg:py-5 rounded-2xl transition-all text-[10px] lg:text-xs uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02]"
                        >
                            Confirm Disposal
                        </button>
                    </div>

                    {/* Mission Overview */}
                    <div className="glass-container p-4 lg:p-6 rounded-3xl border border-white/5 cursor-help" onClick={() => showToast('Estimated Time of Arrival: 14m.', 'info')}>
                        <div className="grid grid-cols-3 gap-2">
                            <DataPoint label="Time" value="14" unit="m" />
                            <DataPoint label="Dist" value="3.8" unit="km" />
                            <DataPoint label="ETA" value="14:22" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Controls Bar */}
            <div className="min-h-16 flex flex-wrap items-center justify-between px-6 lg:px-10 py-4 lg:py-0 bg-deep-black/90 backdrop-blur-xl border-t border-neon-green/10 z-50 gap-4">
                <div className="flex items-center gap-4 lg:gap-8 text-white/40 text-[8px] lg:text-[10px] font-bold uppercase tracking-[0.2em]">
                    <div className="flex items-center gap-1.5"><span className="material-symbols-outlined text-xs lg:text-sm">settings_input_hdmi</span> Link Stable</div>
                    <div className="flex items-center gap-1.5 hidden sm:flex"><span className="material-symbols-outlined text-xs lg:text-sm">satellite</span> GPS Active</div>
                </div>
                <div className="flex items-center gap-4 lg:gap-6">
                    <span
                        onClick={() => showToast('Security lock: Engaged. Physical safeguards active.', 'info')}
                        className="material-symbols-outlined p-2 hover:bg-neon-green/10 rounded-full cursor-pointer transition-colors text-white/70 text-lg lg:text-xl"
                    >
                        shield_lock
                    </span>
                    <span
                        onClick={() => showToast('Protocol Settings: Cloud sync stable.', 'info')}
                        className="material-symbols-outlined p-2 hover:bg-neon-green/10 rounded-full cursor-pointer transition-colors text-white/70 text-lg lg:text-xl"
                    >
                        settings
                    </span>
                    <div className="w-px h-6 bg-white/5 hidden sm:block"></div>
                    <button
                        onClick={handleTerminate}
                        className="flex items-center gap-2 lg:gap-3 px-4 py-2 lg:px-6 lg:py-2 rounded-full border border-red-500/30 text-red-500 font-bold uppercase text-[8px] lg:text-[10px] tracking-widest hover:bg-red-500/10 transition-all truncate"
                    >
                        Terminate Session
                    </button>
                </div>
            </div>
        </div>
    );
};

/* --- SHARED COMPONENTS --- */
const StatCard = ({ icon, label, value, trend, color = "text-white" }) => (
    <div className="glass-container rounded-3xl p-6 border border-white/5 hover:border-neon-green/20 transition-all cursor-pointer group">
        <div className="flex items-center justify-between mb-4">
            <div className="size-10 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 group-hover:text-neon-green transition-all">
                <span className="material-symbols-outlined text-2xl">{icon}</span>
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-widest opacity-60 ${color}`}>{trend}</span>
        </div>
        <div className="space-y-1">
            <p className="text-3xl font-black text-white font-display tracking-tight group-hover:neon-text-glow transition-all">{value}</p>
            <p className="text-xs font-bold uppercase tracking-widest text-white/30">{label}</p>
        </div>
    </div>
);

const MiniDataCard = ({ icon, label, value }) => (
    <div className="bg-charcoal/60 backdrop-blur-xl p-5 rounded-2xl border border-white/5 hover:border-neon-green/20 group transition-all">
        <span className="material-symbols-outlined text-neon-green mb-2 group-hover:neon-text-glow transition-all">{icon}</span>
        <p className="text-[9px] uppercase tracking-widest font-bold text-white/40 mb-1">{label}</p>
        <p className="text-lg font-bold text-white uppercase">{value}</p>
    </div>
);

const CategoryBtn = ({ icon, label }) => (
    <button className="flex flex-col items-center gap-3 p-5 rounded-3xl glass-container border border-white/5 hover:border-neon-green/50 hover:bg-neon-green/5 group transition-all">
        <span className="material-symbols-outlined text-white/20 group-hover:text-neon-green transition-all text-4xl">{icon}</span>
        <span className="text-[10px] font-extrabold tracking-widest uppercase text-white/40 group-hover:text-white">{label}</span>
    </button>
);

const LeaderboardItem = ({ rank, name, score, active = false }) => (
    <div className={`flex items-center gap-4 ${active ? 'p-4 -mx-4 bg-neon-green/10 rounded-2xl border border-neon-green/20' : 'p-2'}`}>
        <span className={`text-xl font-bold font-display ${active ? 'text-neon-green' : 'text-white/20'}`}>{rank}</span>
        <div className={`size-10 rounded-full flex items-center justify-center text-[10px] font-black border ${active ? 'bg-neon-green text-deep-black border-neon-green' : 'bg-charcoal text-white/40 border-white/10'}`}>
            {active ? 'YOU' : name.split(' ').map(n => n[0]).join('')}
        </div>
        <div className="flex-1 min-w-0">
            <p className={`text-sm font-bold truncate ${active ? 'text-white' : 'text-white/70'}`}>{name}</p>
            <p className={`text-[10px] font-black tracking-widest uppercase ${active ? 'text-neon-green/70' : 'text-neon-green'}`}>{score}</p>
        </div>
        {active && <div className="size-2 bg-neon-green rounded-full animate-pulse shadow-[0_0_8px_#39FF14]"></div>}
    </div>
);

const DriverStatsCard = ({ label, value, unit, percent, icon }) => (
    <div className="glass-container p-5 rounded-2xl border border-neon-green/10 hover:border-neon-green/30 transition-all bg-charcoal/40">
        <div className="flex items-center justify-between mb-3">
            <span className="material-symbols-outlined text-neon-green neon-text-glow">{icon}</span>
            <span className="text-[10px] font-black text-neon-green bg-neon-green/10 px-2 py-0.5 rounded-full border border-neon-green/30 uppercase tracking-widest">Normal</span>
        </div>
        <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mb-1">{label}</p>
        <p className="text-2xl font-black text-white font-display tracking-tight">{value} <span className="text-[10px] text-white/40 font-bold uppercase ml-1">{unit}</span></p>
        <div className="w-full h-1 bg-black rounded-full mt-4 overflow-hidden border border-white/5">
            <div className={`h-full bg-neon-green`} style={{ width: `${percent}%` }}></div>
        </div>
    </div>
);

const DataPoint = ({ label, value, unit }) => (
    <div className="text-center p-2">
        <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest mb-1">{label}</p>
        <p className="font-black text-white text-xl tracking-tighter">
            {value}
            {unit && <span className="text-[10px] ml-0.5 opacity-50 uppercase">{unit}</span>}
        </p>
    </div>
);

export default Dashboard;

