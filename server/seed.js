require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Bin = require('./models/Bin');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-waste-db')
    .then(() => {
        console.log('Connected to MongoDB for seeding');
        seedData();
    })
    .catch(err => console.error(err));

async function seedData() {
    try {
        await User.deleteMany({});
        await Bin.deleteMany({});

        // Create Users (Password hashing handled by pre-save hook)
        await User.create([
            { name: 'Admin User', email: 'admin@example.com', password: 'password123', role: 'Admin' },
            { name: 'Driver Bob', email: 'driver@example.com', password: 'password123', role: 'Driver' },
            { name: 'Citizen Jane', email: 'citizen@example.com', password: 'password123', role: 'Citizen' }
        ]);

        // Create Bins
        const bins = [
            { binId: 'BIN-001', location: { lat: 17.4265, lng: 78.5012, address: 'Warasiguda Main Road' }, fillLevel: 20 },
            { binId: 'BIN-002', location: { lat: 17.4275, lng: 78.5022, address: 'Warasiguda Sector 2' }, fillLevel: 95 }, // Critical
            { binId: 'BIN-003', location: { lat: 17.4285, lng: 78.5032, address: 'Warasiguda Market Area' }, fillLevel: 45 },
            { binId: 'BIN-004', location: { lat: 17.4295, lng: 78.5042, address: 'Warasiguda North' }, fillLevel: 92 } // Critical
        ];

        await Bin.create(bins);

        console.log('Database seeded successfully');
        mongoose.connection.close();
    } catch (error) {
        console.error('Error seeding data:', error);
        mongoose.connection.close();
    }
}
