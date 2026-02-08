import { useToast } from '../components/Toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const Bins = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [bins, setBins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterCritical, setFilterCritical] = useState(false);
    const [wasteType, setWasteType] = useState('General');
    const [showAddBin, setShowAddBin] = useState(false);

    const fetchBins = async (isBackground = false) => {
        try {
            if (!isBackground) setLoading(true);
            let url = `${API_URL}/api/bins`;
            if (user?.role === 'Driver' && filterCritical) url += '/critical';

            const res = await axios.get(url);
            setBins(res.data);
        } catch (err) {
            console.error('Error fetching bins:', err);
            showToast('Connectivity error. Retrying sync...', 'error');
        } finally {
            if (!isBackground) setLoading(false);
        }
    };

    useEffect(() => {
        fetchBins();
        const interval = setInterval(() => fetchBins(true), 5000);
        return () => clearInterval(interval);
    }, [filterCritical, user?.role]);

    const handleDispose = async (bin, amount) => {
        if (!bin) return;
        const newLevel = Math.min(100, bin.fillLevel + amount);
        try {
            await axios.put(`${API_URL}/api/bins/${bin.binId}`, {
                fillLevel: newLevel,
                userId: user?.id || user?._id,
                wasteType,
                amount
            });
            showToast(`Processed ${amount}kg ${wasteType} waste into ${bin.binId}`, 'success');
            fetchBins(true);
        } catch (err) {
            console.error('Error disposing:', err);
            showToast('Authorization required or transmission failed.', 'error');
        }
    };

    const handleEmpty = async (bin) => {
        showToast(`Cleaning Unit #${bin.binId}. Initiating local purge...`, 'info');
        let currentFill = bin.fillLevel;
        const interval = setInterval(async () => {
            currentFill = Math.max(0, currentFill - 10);
            setBins(prev => prev.map(b => b.binId === bin.binId ? { ...b, fillLevel: currentFill } : b));

            if (currentFill <= 0) {
                clearInterval(interval);
                try {
                    await axios.put(`${API_URL}/api/bins/${bin.binId}`, { fillLevel: 0, maintenanceRequest: '' });
                    showToast(`Unit #${bin.binId} successfully purged and recalibrated.`, 'success');
                    fetchBins(true);
                } catch (err) {
                    console.error('Error emptying:', err);
                    showToast('Purge interrupted. Manual override required.', 'error');
                }
            }
        }, 150);
    };

    const handleDispatch = async (bin) => {
        try {
            await axios.put(`${API_URL}/api/bins/${bin.binId}`, { maintenanceRequest: 'Cleanup Requested' });
            showToast(`Maintenance drone dispatched to Sector ${bin.location?.address}`, 'info');
            fetchBins(true);
        } catch (err) {
            console.error('Error dispatching:', err);
            showToast('Fleet dispatch failure.', 'error');
        }
    };

    const handleDeleteBin = async (binId) => {
        if (!window.confirm(`Permanently delete unit ${binId}?`)) return;
        try {
            await axios.delete(`${API_URL}/api/bins/${binId}`);
            showToast(`Unit ${binId} decommissioned from network.`, 'warning');
            fetchBins(true);
        } catch (err) {
            console.error('Error deleting bin:', err);
            showToast('Protocol restriction: Cannot delete active unit.', 'error');
        }
    };

    const handleAddBin = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const binId = formData.get('binId');
        try {
            await axios.post(`${API_URL}/api/bins`, {
                binId,
                location: { address: formData.get('location') }
            });
            showToast(`Unit ${binId} deployed and online.`, 'success');
            setShowAddBin(false);
            fetchBins(true);
            e.target.reset();
        } catch (err) {
            console.error('Error adding bin:', err);
            showToast('Satellite registration failed. Check Sensor ID.', 'error');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh] text-neon-green">
            <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-5xl animate-spin">refresh</span>
                <p className="font-bold tracking-widest uppercase text-xs">Syncing Unit Network...</p>
            </div>
        </div>
    );

    return (
        <div className="p-6 lg:p-10 space-y-8 lg:space-y-10">
            {/* Header Section */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="min-w-0 flex-1">
                    <h1 className="text-2xl lg:text-3xl font-black text-white uppercase tracking-tight flex items-center gap-3 truncate">
                        <span className="material-symbols-outlined text-neon-green text-2xl lg:text-3xl">hub</span>
                        Smart Unit Network
                    </h1>
                    <p className="text-white/40 text-[8px] lg:text-[10px] font-bold uppercase tracking-[0.3em] mt-1 shrink-0">Real-time resource distribution protocol</p>
                </div>

                <div className="flex items-center gap-3 lg:gap-4 w-full md:w-auto">
                    {user?.role === 'Admin' && (
                        <button
                            onClick={() => setShowAddBin(true)}
                            className="flex-1 md:flex-none px-4 lg:px-6 py-3 bg-neon-green text-deep-black font-black uppercase text-[10px] lg:text-xs tracking-widest rounded-xl hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2"
                        >
                            <span className="material-symbols-outlined text-lg">add_circle</span> Deploy
                        </button>
                    )}
                    {(user?.role === 'Driver' || user?.role === 'operator') && (
                        <button
                            onClick={() => setFilterCritical(!filterCritical)}
                            className={`flex-1 md:flex-none px-4 lg:px-6 py-3 rounded-xl font-black uppercase text-[10px] lg:text-xs tracking-widest transition-all flex items-center justify-center gap-2 border ${filterCritical
                                ? 'bg-red-500/10 border-red-500/30 text-red-500 shadow-md'
                                : 'bg-white/5 border-white/10 text-white/50 hover:border-white/20'
                                }`}
                        >
                            <span className="material-symbols-outlined text-lg">{filterCritical ? 'error' : 'view_list'}</span>
                            {filterCritical ? "Critical" : "Scan All"}
                        </button>
                    )}
                </div>
            </header>

            {/* Units Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                <AnimatePresence mode="popLayout">
                    {bins.map(bin => (
                        <BinCard
                            key={bin.binId}
                            bin={bin}
                            role={user?.role}
                            wasteType={wasteType}
                            onDispose={(amount) => handleDispose(bin, amount)}
                            onEmpty={() => handleEmpty(bin)}
                            onDispatch={() => handleDispatch(bin)}
                            onDelete={() => handleDeleteBin(bin.binId)}
                            setWasteType={setWasteType}
                        />
                    ))}
                </AnimatePresence>
            </div>

            {/* Modal: Deploy Unit */}
            <AnimatePresence>
                {showAddBin && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-6 bg-deep-black/80 backdrop-blur-xl"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            className="glass-container p-6 lg:p-10 rounded-[2rem] lg:rounded-[2.5rem] w-full max-w-md border border-white/5 shadow-2x relative"
                        >
                            <button
                                onClick={() => setShowAddBin(false)}
                                className="absolute top-6 right-6 lg:top-8 lg:right-8 text-white/40 hover:text-red-500 transition-colors"
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>

                            <div className="mb-6 lg:mb-8">
                                <h3 className="text-xl lg:text-2xl font-black text-white uppercase tracking-tight mb-2">Deploy Unit</h3>
                                <p className="text-[10px] font-bold text-neon-green/60 uppercase tracking-widest">Registering new endpoint</p>
                            </div>

                            <form onSubmit={handleAddBin} className="space-y-4 lg:space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black uppercase text-white/30 tracking-widest mb-2 ml-4">Sensor ID</label>
                                    <input
                                        name="binId"
                                        className="w-full bg-deep-black border border-white/10 rounded-2xl px-6 py-4 text-sm text-white placeholder:text-white/10 focus:border-neon-green/50 outline-none transition-all font-bold"
                                        placeholder="e.g. CORE-NODE-99"
                                        required
                                    />
                                </div>
                                <div className="pb-4">
                                    <label className="block text-[10px] font-black uppercase text-white/30 tracking-widest mb-2 ml-4">Geospatial Coordinate</label>
                                    <input
                                        name="location"
                                        className="w-full bg-deep-black border border-white/10 rounded-2xl px-6 py-4 text-sm text-white placeholder:text-white/10 focus:border-neon-green/50 outline-none transition-all font-bold"
                                        placeholder="Sector / Area Name"
                                        required
                                    />
                                </div>
                                <button type="submit" className="w-full py-4 lg:py-5 bg-neon-green text-deep-black font-black uppercase text-[10px] lg:text-xs tracking-[0.2em] rounded-2xl shadow-xl hover:scale-[1.02] transition-all">
                                    Finalize Deployment
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const BinCard = ({ bin, role, wasteType, onDispose, onEmpty, onDispatch, onDelete, setWasteType }) => {
    const isOffline = bin.status === 'Offline';
    const [localAmount, setLocalAmount] = useState(15);
    const [showFullAlert, setShowFullAlert] = useState(false);
    const fillPercent = bin.fillLevel;

    // Status colors
    const getStatusColor = () => {
        if (bin.maintenanceRequest) return 'text-red-500';
        if (fillPercent >= 85) return 'text-orange-500';
        return 'text-neon-green';
    };

    const handleUse = () => {
        if (fillPercent >= 100) {
            setShowFullAlert(true);
            setTimeout(() => setShowFullAlert(false), 3000);
            return;
        }
        onDispose(localAmount);
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`glass-container rounded-[2rem] p-6 lg:p-8 border hover:border-neon-green/30 transition-all group relative overflow-hidden ${bin.maintenanceRequest ? 'border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.1)]' : 'border-white/5'
                }`}
        >
            {/* Header Info */}
            <div className="flex justify-between items-start mb-6 lg:mb-10">
                <div className="space-y-1 min-w-0">
                    <h3 className="text-lg lg:text-xl font-black text-white uppercase tracking-tight truncate">{bin.binId}</h3>
                    <div className="flex items-center gap-1.5 opacity-40">
                        <span className="material-symbols-outlined text-[10px] font-bold">location_on</span>
                        <p className="text-[10px] font-bold uppercase tracking-widest truncate max-w-[120px] lg:max-w-[150px]">{bin.location?.address || 'Node Sector'}</p>
                    </div>
                </div>

                <div className={`flex flex-col items-end gap-1 lg:gap-1.5 flex-shrink-0`}>
                    <div className={`size-2.5 lg:size-3 rounded-full shadow-[0_0_10px_currentColor] ${isOffline ? 'bg-red-500 text-red-500' : 'bg-neon-green text-neon-green'} transition-all`}></div>
                    <span className={`text-[8px] font-black uppercase tracking-widest ${isOffline ? 'text-red-500' : 'text-neon-green'}`}>
                        {isOffline ? 'Offline' : 'Active'}
                    </span>
                </div>
            </div>

            {/* Fill Level Visualization */}
            <div className="relative h-40 lg:h-48 flex items-center justify-center mb-8 lg:mb-10 overflow-hidden">
                {/* 3D-ish Cylinder Background */}
                <div className="relative w-28 lg:w-32 h-32 lg:h-40 bg-charcoal border-x-2 border-t-2 border-white/5 rounded-t-[1.5rem] lg:rounded-t-[2rem] rounded-b-xl shadow-2xl flex items-end">
                    <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'linear-gradient(90deg, transparent 50%, rgba(255,255,255,0.1) 50%)', backgroundSize: '15px 100%' }}></div>

                    {/* The "Liquid" */}
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${fillPercent}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={`w-full relative transition-all duration-300 ${fillPercent >= 85 ? 'bg-gradient-to-t from-red-500/40 to-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.3)]' : 'liquid-fill'
                            }`}
                    >
                        {/* Top surface effect */}
                        <div className={`absolute top-0 left-0 right-0 h-4 blur-[4px] ${fillPercent >= 85 ? 'bg-red-400/40' : 'bg-neon-green/40'}`}></div>
                    </motion.div>

                    {/* Numeric Display */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
                        <span className={`text-4xl lg:text-5xl font-black tracking-tighter transition-all ${fillPercent >= 85 ? 'text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'text-white'}`}>
                            {fillPercent}%
                        </span>
                        <span className="text-[8px] font-bold uppercase tracking-[0.4em] text-white/30 mt-1">Resource Index</span>
                    </div>
                </div>
            </div>

            {/* Alerts */}
            <AnimatePresence>
                {bin.maintenanceRequest && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center gap-3"
                    >
                        <span className="material-symbols-outlined text-red-500 animate-pulse text-sm">warning</span>
                        <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest">{bin.maintenanceRequest}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Interaction Layer */}
            <div className="space-y-4">
                {/* Citizen Controls */}
                {(role?.toLowerCase() === 'citizen' || !role) && !isOffline && (
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="flex-1 bg-charcoal/40 rounded-2xl border border-white/10 px-4 py-2.5 lg:py-3 flex items-center gap-3">
                                <span className="material-symbols-outlined text-neon-green text-base lg:text-lg">category</span>
                                <select
                                    className="bg-transparent text-[10px] font-bold uppercase tracking-widest text-white outline-none w-full appearance-none"
                                    value={wasteType}
                                    onChange={(e) => setWasteType(e.target.value)}
                                >
                                    <option value="General">General</option>
                                    <option value="Organic">Organic</option>
                                    <option value="Plastic">Plastic</option>
                                    <option value="Hazardous">Hazardous</option>
                                </select>
                            </div>
                            <button
                                onClick={handleUse}
                                className="px-6 lg:px-8 bg-neon-green text-deep-black font-black uppercase text-[10px] tracking-widest rounded-2xl shadow-lg hover:scale-[1.02] transition-all"
                            >
                                Send
                            </button>
                        </div>

                        <div className="px-2 lg:px-4 space-y-3">
                            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-white/40">
                                <span>Input Weight Index</span>
                                <span className="text-neon-green">{localAmount} KG</span>
                            </div>
                            <input
                                type="range"
                                min="1" max="50"
                                value={localAmount}
                                onChange={(e) => setLocalAmount(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-neon-green"
                            />
                        </div>
                    </div>
                )}

                {/* Admin/Driver Controls */}
                <div className="flex gap-2 lg:gap-3">
                    {role?.toLowerCase() === 'admin' && (
                        <>
                            {!bin.maintenanceRequest && (
                                <button
                                    onClick={onDispatch}
                                    className="flex-1 py-4 bg-white/5 border border-white/10 text-white font-bold uppercase text-[9px] lg:text-[10px] tracking-widest rounded-2xl hover:bg-neon-green hover:text-deep-black hover:border-neon-green transition-all flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-sm">local_shipping</span> Dispatch
                                </button>
                            )}
                            <button
                                onClick={onDelete}
                                className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl hover:bg-red-500 transition-all group/del"
                            >
                                <span className="material-symbols-outlined text-lg group-hover/del:rotate-12">delete_forever</span>
                            </button>
                        </>
                    )}

                    {(role?.toLowerCase() === 'driver' || role?.toLowerCase() === 'operator') && bin.maintenanceRequest && (
                        <button
                            onClick={onEmpty}
                            className="w-full py-5 bg-neon-green text-deep-black font-black uppercase text-[10px] lg:text-xs tracking-widest rounded-2xl shadow-xl flex items-center justify-center gap-3 overflow-hidden"
                        >
                            <span className="material-symbols-outlined animate-spin-slow">refresh</span> Emptying Node...
                        </button>
                    )}
                </div>
            </div>

            {/* Overlays / Modals within card */}
            <AnimatePresence>
                {showFullAlert && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="absolute inset-2 z-20 glass-container border-red-500/50 bg-red-950/90 rounded-[1.8rem] flex flex-col items-center justify-center p-6 lg:p-8 text-center"
                    >
                        <span className="material-symbols-outlined text-red-500 text-4xl lg:text-5xl mb-4 animate-bounce">warning</span>
                        <h4 className="text-red-500 font-black text-lg lg:text-xl mb-2 uppercase tracking-tight">Capacity Max</h4>
                        <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest leading-relaxed">Limit reached. Reroute to alternate terminal.</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Bins;

