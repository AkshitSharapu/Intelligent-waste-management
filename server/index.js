require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-waste-db')
    .then(() => {
        console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
        console.log(`Connection URI: ${process.env.MONGODB_URI || 'default'}`);
    })
    .catch(err => console.error('MongoDB connection error:', err));

// Routes Placeholder
app.get('/', (req, res) => {
    res.send('Smart Waste Management API');
});

// Import Routes (to be created)
const authRoutes = require('./routes/auth');
const binRoutes = require('./routes/bins');
const analyticsRoutes = require('./routes/analytics');

app.use('/api/auth', authRoutes);
app.use('/api/bins', binRoutes);
app.use('/api/analytics', analyticsRoutes);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
