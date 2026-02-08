const express = require('express');
const Bin = require('../models/Bin');
const WasteLog = require('../models/WasteLog');
const router = express.Router();

// GET /api/analytics/overview - Overall system statistics
router.get('/overview', async (req, res) => {
    try {
        const totalBins = await Bin.countDocuments();
        const criticalBins = await Bin.countDocuments({ fillLevel: { $gt: 90 } });
        const bins = await Bin.find();
        const avgFillLevel = bins.length > 0
            ? Math.round(bins.reduce((sum, bin) => sum + bin.fillLevel, 0) / bins.length)
            : 0;

        // Collections today (bins emptied today)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const collectionsToday = await WasteLog.countDocuments({
            timestamp: { $gte: today }
        });

        res.json({
            totalBins,
            criticalBins,
            avgFillLevel,
            collectionsToday
        });
    } catch (error) {
        console.error('Error in GET /api/analytics/overview:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/analytics/trends?days=7 - Fill level trends over time
router.get('/trends', async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 7;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const bins = await Bin.find();
        const logs = await WasteLog.find({
            timestamp: { $gte: startDate }
        }).sort({ timestamp: 1 });

        // Group logs by date
        const trendData = [];
        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - (days - i - 1));
            date.setHours(0, 0, 0, 0);

            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);

            const dayLogs = logs.filter(log => {
                const logDate = new Date(log.timestamp);
                return logDate >= date && logDate < nextDate;
            });

            trendData.push({
                date: date.toISOString().split('T')[0],
                collections: dayLogs.length,
                avgFillLevel: bins.length > 0 ? Math.round(bins.reduce((sum, bin) => sum + bin.fillLevel, 0) / bins.length) : 0
            });
        }

        res.json(trendData);
    } catch (error) {
        console.error('Error in GET /api/analytics/trends:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/analytics/waste-types - Breakdown of waste types
router.get('/waste-types', async (req, res) => {
    try {
        const logs = await WasteLog.find();

        const wasteTypes = {};
        logs.forEach(log => {
            const type = log.wasteType || 'General';
            wasteTypes[type] = (wasteTypes[type] || 0) + log.amount;
        });

        const data = Object.keys(wasteTypes).map(type => ({
            name: type,
            value: wasteTypes[type]
        }));

        res.json(data);
    } catch (error) {
        console.error('Error in GET /api/analytics/waste-types:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
