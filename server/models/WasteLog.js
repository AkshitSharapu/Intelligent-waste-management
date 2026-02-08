const mongoose = require('mongoose');

const wasteLogSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    binId: { type: String, required: true },
    location: { type: String, required: true },
    wasteType: { type: String, required: true },
    amount: { type: Number, required: true }, // Fill amount in %
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('WasteLog', wasteLogSchema);
