const mongoose = require('mongoose');

const binSchema = new mongoose.Schema({
    binId: { type: String, required: true, unique: true },
    location: {
        lat: { type: Number, default: 0 },
        lng: { type: Number, default: 0 },
        address: { type: String }
    },
    fillLevel: { type: Number, default: 0, min: 0, max: 100 },
    lastEmptied: { type: Date, default: Date.now },
    status: { type: String, enum: ['Online', 'Offline'], default: 'Online' },
    maintenanceRequest: { type: String, default: '' } // Message from Admin (e.g., "Urgent Pickup")
});

module.exports = mongoose.model('Bin', binSchema);
