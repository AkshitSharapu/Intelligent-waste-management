const express = require('express');
const Bin = require('../models/Bin');
const WasteLog = require('../models/WasteLog');
const User = require('../models/User'); // Import User to fetch user details
const router = express.Router();

// GET /api/bins - Fetch all bins (Admin)
router.get('/', async (req, res) => {
    try {
        const bins = await Bin.find();
        res.json(bins);
    } catch (error) {
        console.error('Error in GET /api/bins:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/bins/logs - Fetch recent waste logs
router.get('/logs', async (req, res) => {
    try {
        const logs = await WasteLog.find().sort({ timestamp: -1 }).limit(20);
        res.json(logs);
    } catch (error) {
        console.error('Error in GET /api/bins:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/bins/critical - Fetch bins > 90% full (Driver)
router.get('/critical', async (req, res) => {
    try {
        const criticalBins = await Bin.find({ fillLevel: { $gt: 90 } });
        res.json(criticalBins);
    } catch (error) {
        console.error('Error in GET /api/bins:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/bins/route - Get optimized route for critical bins
router.get('/route', async (req, res) => {
    try {
        const criticalBins = await Bin.find({ fillLevel: { $gt: 90 } });

        if (criticalBins.length === 0) {
            return res.json([]);
        }

        // Simple nearest-neighbor algorithm for route optimization
        const optimizedRoute = [];
        const remaining = [...criticalBins];

        // Start with the first bin
        let current = remaining.shift();
        optimizedRoute.push(current);

        // Find nearest bin iteratively
        while (remaining.length > 0) {
            let nearestIndex = 0;
            let minDistance = Infinity;

            for (let i = 0; i < remaining.length; i++) {
                const distance = Math.sqrt(
                    Math.pow(current.location.lat - remaining[i].location.lat, 2) +
                    Math.pow(current.location.lng - remaining[i].location.lng, 2)
                );

                if (distance < minDistance) {
                    minDistance = distance;
                    nearestIndex = i;
                }
            }

            current = remaining.splice(nearestIndex, 1)[0];
            optimizedRoute.push(current);
        }

        res.json(optimizedRoute);
    } catch (error) {
        console.error('Error in GET /api/bins/route:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// POST /api/bins - Create a new bin (Admin)
router.post('/', async (req, res) => {
    try {
        const { binId, location } = req.body;
        const bin = new Bin({ binId, location, fillLevel: 0 });
        await bin.save();
        res.status(201).json(bin);
    } catch (error) {
        console.error('Error in GET /api/bins:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// DELETE /api/bins/:id - Delete a bin (Admin)
router.delete('/:id', async (req, res) => {
    try {
        console.log(`Attempting to delete bin with binId: ${req.params.id}`);
        const deletedBin = await Bin.findOneAndDelete({ binId: req.params.id });
        if (!deletedBin) {
            console.log(`Bin not found: ${req.params.id}`);
            return res.status(404).json({ message: 'Bin not found' });
        }
        console.log(`Successfully deleted bin: ${req.params.id}`);
        res.json({ message: 'Bin deleted' });
    } catch (error) {
        console.error('Error in DELETE /api/bins:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// PUT /api/bins/:id - Update fill level and Log Waste
router.put('/:id', async (req, res) => {
    try {
        const { fillLevel, userId, wasteType, amount, maintenanceRequest, status } = req.body;

        // Prepare update object
        const updateData = {};
        if (fillLevel !== undefined) updateData.fillLevel = fillLevel;
        if (fillLevel === 0) updateData.lastEmptied = Date.now();
        if (maintenanceRequest !== undefined) updateData.maintenanceRequest = maintenanceRequest;
        if (status !== undefined) updateData.status = status;

        // Find by custom binId
        const bin = await Bin.findOne({ binId: req.params.id });

        if (!bin) return res.status(404).json({ message: 'Bin not found' });

        // Apply updates manually
        if (fillLevel !== undefined) bin.fillLevel = fillLevel;
        if (fillLevel === 0) bin.lastEmptied = Date.now();
        if (maintenanceRequest !== undefined) bin.maintenanceRequest = maintenanceRequest;
        if (status !== undefined) bin.status = status;

        await bin.save();

        // If this is a disposal action (amount > 0)
        if (amount > 0 && userId) {
            const user = await User.findById(userId);
            if (user) {
                const log = new WasteLog({
                    userId: user._id,
                    userName: user.name,
                    binId: bin.binId,
                    location: bin.location.address,
                    wasteType: wasteType || 'General',
                    amount: amount
                });
                await log.save();
            }
        }

        res.json(bin);
    } catch (error) {
        console.error('Error in PUT /api/bins:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
