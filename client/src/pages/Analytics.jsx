import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const Analytics = () => {
    const [overview, setOverview] = useState({ totalBins: 0, criticalBins: 0, avgFillLevel: 0, collectionsToday: 0 });
    const [trends, setTrends] = useState([]);
    const [wasteTypes, setWasteTypes] = useState([]);
    const [timeRange, setTimeRange] = useState(7);
    const [loading, setLoading] = useState(true);

    const COLORS = ['#39FF14', '#00b894', '#067a2d', '#4a6352', '#E0FFF0'];

    useEffect(() => {
        fetchAnalytics();
    }, [timeRange]);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const [overviewRes, trendsRes, wasteTypesRes] = await Promise.all([
                axios.get(`${API_URL}/api/analytics/overview`),
                axios.get(`${API_URL}/api/analytics/trends?days=${timeRange}`),
                axios.get(`${API_URL}/api/analytics/waste-types`)
            ]);

            setOverview(overviewRes.data);
            setTrends(trendsRes.data);
            setWasteTypes(wasteTypesRes.data);
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh] text-neon-green">
            <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-5xl animate-spin">monitoring</span>
                <p className="font-bold tracking-widest uppercase text-xs">Processing Intelligence...</p>
            </div>
        </div>
    );

    return (
        <div className="p-6 lg:p-10 space-y-8 lg:space-y-10">
            <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
                <div className="flex items-center gap-4 lg:gap-6 min-w-0">
                    <Link to="/dashboard" className="size-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl border border-white/10 flex items-center justify-center text-white/40 hover:text-neon-green hover:border-neon-green/30 transition-all group flex-shrink-0">
                        <span className="material-symbols-outlined transition-transform group-hover:-translate-x-1 text-xl lg:text-2xl">arrow_back</span>
                    </Link>
                    <div className="min-w-0">
                        <h1 className="text-2xl lg:text-3xl font-black text-white uppercase tracking-tight flex items-center gap-3 truncate">
                            <span className="material-symbols-outlined text-neon-green text-2xl lg:text-3xl">insights</span>
                            <span className="truncate">City Intelligence</span>
                        </h1>
                        <p className="text-white/40 text-[8px] lg:text-[10px] font-bold uppercase tracking-[0.3em] mt-1 truncate">Urban resource dynamics & predictive modeling</p>
                    </div>
                </div>

                <div className="flex p-1 bg-black/40 rounded-xl border border-white/5 w-full xl:w-auto overflow-hidden">
                    {[7, 14, 30].map(days => (
                        <button
                            key={days}
                            onClick={() => setTimeRange(days)}
                            className={`flex-1 xl:flex-none px-4 lg:px-6 py-2.5 rounded-lg text-[9px] lg:text-[10px] font-bold uppercase tracking-widest transition-all ${timeRange === days
                                ? 'bg-neon-green text-deep-black shadow-[0_0_15px_rgba(57,255,20,0.3)]'
                                : 'text-white/40 hover:text-white'
                                }`}
                        >
                            {days}D Cycle
                        </button>
                    ))}
                </div>
            </header>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                <AnalyticsCard label="Total Units" value={overview.totalBins} icon="hub" />
                <AnalyticsCard label="Critical State" value={overview.criticalBins} icon="emergency" color="text-red-500" />
                <AnalyticsCard label="Saturation" value={`${overview.avgFillLevel}%`} icon="water_drop" />
                <AnalyticsCard label="Collections" value={overview.collectionsToday} icon="task_alt" color="text-neon-green" />
            </div>

            <div className="grid grid-cols-12 gap-6 lg:gap-8">
                {/* Trends Chart */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="col-span-12 lg:col-span-8 glass-container rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-white/5"
                >
                    <div className="flex items-center justify-between mb-8 lg:mb-12">
                        <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined text-neon-green">analytics</span>
                            <h3 className="text-lg lg:text-xl font-bold uppercase tracking-tight text-white">Trends</h3>
                        </div>
                        <span className="text-[8px] lg:text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">{timeRange}D Active</span>
                    </div>

                    <div className="h-[300px] sm:h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trends}>
                                <defs>
                                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#39FF14" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#39FF14" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                                <XAxis
                                    dataKey="date"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 8, fill: 'rgba(255,255,255,0.3)', fontWeight: 700 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 8, fill: 'rgba(255,255,255,0.3)', fontWeight: 700 }}
                                    dx={-10}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#0D0D0D',
                                        borderRadius: '16px',
                                        border: '1px solid rgba(57, 255, 20, 0.2)',
                                        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                                        fontSize: '9px',
                                        fontWeight: 800,
                                        color: '#fff'
                                    }}
                                    itemStyle={{ color: '#39FF14' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="collections"
                                    stroke="#39FF14"
                                    strokeWidth={4}
                                    fillOpacity={1}
                                    fill="url(#colorVal)"
                                    animationDuration={2000}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Pie Chart */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="col-span-12 lg:col-span-4 glass-container rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-white/5"
                >
                    <div className="mb-8 lg:mb-12">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="material-symbols-outlined text-neon-green">pie_chart</span>
                            <h3 className="text-lg lg:text-xl font-bold uppercase tracking-tight text-white">Resources</h3>
                        </div>
                        <p className="text-[9px] lg:text-[10px] font-bold text-white/30 uppercase tracking-widest">Aggregate composition</p>
                    </div>

                    <div className="h-[300px] lg:h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={wasteTypes}
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={10}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {wasteTypes.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="hover:opacity-80 transition-opacity" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#0D0D0D',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        fontSize: '10px'
                                    }}
                                />
                                <Legend
                                    verticalAlign="bottom"
                                    height={36}
                                    iconType="circle"
                                    formatter={(value) => <span className="text-[8px] lg:text-[9px] font-bold uppercase tracking-widest text-white/50 ml-2">{value}</span>}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

const AnalyticsCard = ({ label, value, icon, color = "text-white" }) => (
    <div className="glass-container rounded-[1.5rem] lg:rounded-3xl p-6 lg:p-8 border border-white/5 flex items-center gap-4 lg:gap-6 hover:border-neon-green/20 transition-all group cursor-pointer">
        <div className="size-12 lg:size-14 rounded-xl lg:rounded-2xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-neon-green group-hover:bg-neon-green/5 transition-all">
            <span className="material-symbols-outlined text-2xl lg:text-3xl transition-transform group-hover:scale-110">{icon}</span>
        </div>
        <div className="min-w-0">
            <div className={`text-2xl lg:text-3xl font-black font-display tracking-tight group-hover:neon-text-glow transition-all truncate ${color}`}>{value}</div>
            <div className="text-[8px] lg:text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 mt-1 truncate">{label}</div>
        </div>
    </div>
);

export default Analytics;

