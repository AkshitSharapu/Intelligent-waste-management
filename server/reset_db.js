require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const WasteLog = require('./models/WasteLog');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-waste-db')
    .then(async () => {
        console.log('Connected to MongoDB for Reset');
        await User.deleteMany({});
        console.log('All Users deleted.');
        await WasteLog.deleteMany({});
        console.log('All Waste Logs deleted.');
        console.log('Database Reset Complete. Starting Fresh.');
        mongoose.connection.close();
    })
    .catch(err => {
        console.error(err);
        mongoose.connection.close();
    });
