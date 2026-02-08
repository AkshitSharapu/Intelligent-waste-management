import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const RouteMap = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [bins, setBins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [route, setRoute] = useState(null); // Changed to null to indicate no route yet
    const [optimizing, setOptimizing] = useState(false);

    const fetchBins = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/bins`);
            setBins(res.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching bins:', err);
            showToast('Navigation sync failure.', 'error');
        }
    };

    useEffect(() => {
        fetchBins();
        const interval = setInterval(fetchBins, 10000); // Fetch every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const optimizeRoute = async () => {
        setOptimizing(true);
        showToast('Initiating Route Intelligence Protocol...', 'info');
        // Simulate complex calculation
        await new Promise(r => setTimeout(r, 2000));

        const critical = bins.filter(b => b.fillLevel > 70);
        if (critical.length === 0) {
            showToast('No critical nodes found. Current route is optimal.', 'success');
            setOptimizing(false);
            setRoute(null); // Clear route if no critical bins
            return;
        }

        setRoute(critical);
        setOptimizing(false);
        showToast(`Route optimized: ${critical.length} critical units identified.`, 'success');
    };

    const handleEmptyBin = async (binId) => {
        try {
            showToast(`Purging Unit #${binId} via satellite command...`, 'info');
            await axios.put(`${API_URL}/api/bins/${binId}`, { fillLevel: 0, maintenanceRequest: '' });
            showToast(`Unit #${binId} marked as empty.`, 'success');
            fetchBins(); // Refresh bins after emptying
        } catch (err) {
            console.error('Error emptying bin:', err);
            showToast('Satellite link lost. Command failed.', 'error');
        }
    };

    const createColoredIcon = (level) => {
        const color = level > 90 ? '#ef4444' : level > 70 ? '#f59e0b' : '#39FF14';
        const shadow = level > 90 ? 'rgba(239, 68, 68, 0.4)' : level > 70 ? 'rgba(245, 158, 11, 0.4)' : 'rgba(57, 255, 20, 0.4)';
        return L.divIcon({
            className: 'custom-neon-marker',
            html: `<div style="
                background: ${color}; 
                width: 32px; 
                height: 32px; 
                border-radius: 10px; 
                border: 2px solid #050505; 
                box-shadow: 0 0 15px ${shadow};
                display: flex;
                align-items: center;
                justify-content: center;
                color: #050505;
                font-size: 9px;
                font-weight: 900;
                transform: rotate(45deg);
            ">
                <div style="transform: rotate(-45deg)">${level}%</div>
            </div>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16]
        });
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh] text-neon-green">
            <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-5xl animate-spin">explore</span>
                <p className="font-bold tracking-widest uppercase text-xs">Initializing Spatial Engine...</p>
            </div>
        </div>
    );

    const center = bins.length > 0 ? [bins[0].location.lat, bins[0].location.lng] : [17.4265, 78.5012]; // Default to Hyderabad (Warasiguda Area)

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col relative -m-10 overflow-hidden">
            {/* Overlay Header */}
            <header className="absolute top-4 left-4 right-4 lg:top-10 lg:left-10 lg:right-10 z-[1000] flex justify-between items-center pointer-events-none gap-4">
                <div className="flex items-center gap-4 lg:gap-6 pointer-events-auto min-w-0">
                    <Link to="/dashboard" className="size-10 lg:w-12 lg:h-12 glass-container rounded-xl lg:rounded-2xl flex items-center justify-center text-white/40 hover:text-neon-green hover:border-neon-green/30 transition-all group border border-white/5 flex-shrink-0">
                        <span className="material-symbols-outlined transition-transform group-hover:-translate-x-1 text-xl lg:text-2xl">arrow_back</span>
                    </Link>
                    <div className="glass-container px-4 lg:px-8 py-2.5 lg:py-4 rounded-2xl lg:rounded-3xl border border-white/5 shadow-2xl min-w-0">
                        <h2 className="text-base lg:text-xl font-black text-white uppercase tracking-tight flex items-center gap-2 lg:gap-3 truncate">
                            <span className="material-symbols-outlined text-neon-green text-sm lg:text-xl">map</span>
                            <span className="truncate">Spatial Intelligence</span>
                        </h2>
                        <p className="text-white/40 text-[7px] lg:text-[9px] font-bold uppercase tracking-[0.3em] mt-0.5 truncate hidden sm:block">Dynamic route optimization protocol</p>
                    </div>
                </div>

                <div className="pointer-events-auto flex-shrink-0">
                    <button
                        onClick={optimizeRoute}
                        className="px-4 lg:px-8 py-2.5 lg:py-4 bg-neon-green text-deep-black font-black uppercase text-[10px] lg:text-xs tracking-widest rounded-xl lg:rounded-2xl shadow-lg hover:scale-105 transition-all flex items-center gap-2 lg:gap-3"
                    >
                        <span className="material-symbols-outlined text-lg hidden sm:block">rocket_launch</span> Optimize
                    </button>
                </div>
            </header>

            {/* Main Area */}
            <div className="flex-1 flex relative">
                {/* Route Panel */}
                <AnimatePresence>
                    {showRoute && route.length > 0 && (
                        <motion.div
                            initial={{ x: -400, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -400, opacity: 0 }}
                            className="absolute top-24 left-4 right-4 bottom-4 lg:top-32 lg:left-10 lg:bottom-10 lg:w-[380px] z-[999] glass-container rounded-[2rem] lg:rounded-[2.5rem] border border-white/10 shadow-3xl p-6 lg:p-8 flex flex-col pointer-events-auto"
                        >
                            <div className="flex items-center justify-between mb-6 lg:mb-8">
                                <div className="flex items-center gap-3">
                                    <span className="material-symbols-outlined text-neon-green">alt_route</span>
                                    <h3 className="text-base lg:text-lg font-black text-white uppercase tracking-tight">Optimized Path</h3>
                                </div>
                                <span className="px-2.5 py-1 bg-neon-green/10 text-neon-green border border-neon-green/30 rounded-full text-[8px] lg:text-[9px] font-black uppercase tracking-tighter">
                                    {route.length} NODES
                                </span>
                            </div>

                            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3 lg:space-y-4">
                                {route.map((bin, index) => (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: index * 0.05 }}
                                        key={bin.binId}
                                        className="flex items-center gap-3 lg:gap-4 p-3 lg:p-4 rounded-xl lg:rounded-2xl bg-white/5 border border-white/5 hover:border-neon-green/30 group transition-all"
                                    >
                                        <div className="size-8 lg:w-10 lg:h-10 rounded-lg lg:rounded-xl bg-charcoal border border-white/10 flex items-center justify-center font-display font-black text-neon-green group-hover:bg-neon-green group-hover:text-deep-black transition-all text-xs lg:text-sm">
                                            {String(index + 1).padStart(2, '0')}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs lg:text-sm font-bold text-white uppercase tracking-widest truncate">{bin.binId}</p>
                                            <p className="text-[8px] lg:text-[9px] text-white/30 uppercase font-bold truncate">{bin.location?.address}</p>
                                        </div>
                                        <div className={`text-[10px] lg:text-xs font-black font-display flex-shrink-0 ${bin.fillLevel > 90 ? 'text-red-500' : 'text-neon-green'}`}>
                                            {bin.fillLevel}%
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="mt-6 lg:mt-8 pt-6 lg:pt-8 border-t border-white/5">
                                <div className="flex items-center gap-3 p-3 lg:p-4 rounded-xl lg:rounded-2xl bg-neon-green/5 border border-neon-green/10">
                                    <span className="material-symbols-outlined text-neon-green animate-pulse text-base lg:text-lg">bolt</span>
                                    <p className="text-[8px] lg:text-[10px] font-bold text-neon-green/70 uppercase tracking-widest leading-relaxed">
                                        Optimization: <span className="text-white font-black">+34% Efficiency</span>
                                    </p>
                                </div>
                            </div>

                            {/* Close button for mobile panel */}
                            <button
                                onClick={() => setShowRoute(false)}
                                className="mt-4 py-3 bg-white/5 rounded-xl border border-white/10 text-white/40 uppercase text-[8px] font-black tracking-widest hover:text-white transition-all lg:hidden"
                            >
                                Tap to Hide Route Panel
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Map Container */}
                <div className="flex-1 z-0">
                    <MapContainer
                        center={center}
                        zoom={15}
                        style={{ height: '100%', width: '100%' }}
                        zoomControl={false}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        />
                        {bins.map(bin => (
                            <Marker
                                key={bin.binId}
                                position={[bin.location.lat, bin.location.lng]}
                                icon={createColoredIcon(bin.fillLevel)}
                            >
                                <Popup className="neon-popup">
                                    <div className="bg-deep-black p-4 lg:p-6 rounded-2xl lg:rounded-[2rem] border border-neon-green/20 min-w-[180px] lg:min-w-[240px]">
                                        <div className="mb-4 border-b border-white/10 pb-4">
                                            <h3 className="text-neon-green font-black uppercase tracking-widest text-xs lg:text-sm mb-1">{bin.binId}</h3>
                                            <p className="text-[8px] lg:text-[10px] text-white/40 font-bold uppercase tracking-tighter truncate">{bin.location.address}</p>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between gap-4">
                                                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                                    <div
                                                        className={`h-full transition-all duration-1000 ${bin.fillLevel > 80 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-neon-green shadow-[0_0_10px_rgba(57,255,20,0.5)]'}`}
                                                        style={{ width: `${bin.fillLevel}%` }}
                                                    ></div>
                                                </div>
                                                <span className={`text-xs lg:text-sm font-black font-display ${bin.fillLevel > 80 ? 'text-red-500' : 'text-neon-green'}`}>
                                                    {bin.fillLevel}%
                                                </span>
                                            </div>

                                            {user?.role === 'Driver' && bin.fillLevel > 0 && (
                                                <button
                                                    onClick={() => handleEmptyBin(bin.binId)}
                                                    className="w-full py-3 bg-neon-green text-deep-black font-black uppercase text-[10px] tracking-widest rounded-xl shadow-lg hover:scale-[1.02] transition-all"
                                                >
                                                    Empty Unit
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                        {showRoute && route.length > 1 && (
                            <Polyline
                                positions={route.map(bin => [bin.location.lat, bin.location.lng])}
                                color="#39FF14"
                                weight={4}
                                opacity={0.5}
                                dashArray="10, 15"
                            />
                        )}
                    </MapContainer>
                </div>
            </div>

            <style>{`
                .leaflet-popup-content-wrapper {
                    background: transparent !important;
                    box-shadow: none !important;
                    padding: 0 !important;
                }
                .leaflet-popup-tip {
                    background: #050505 !important;
                    border: 1px solid rgba(57, 255, 20, 0.2);
                }
                .leaflet-container {
                    background: #050505 !important;
                }
                .neon-popup .leaflet-popup-content {
                    margin: 0 !important;
                }
            `}</style>
        </div>
    );
};

export default RouteMap;

