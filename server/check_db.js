const mongoose = require('mongoose');
const Bin = require('./models/Bin');

mongoose.connect('mongodb://localhost:27017/smart-waste-db')
    .then(async () => {
        console.log('Connected to MongoDB');
        const count = await Bin.countDocuments();
        console.log(`Bin Count: ${count}`);
        const bins = await Bin.find();
        console.log('Bins:', JSON.stringify(bins, null, 2));
        mongoose.connection.close();
    })
    .catch(err => console.error(err));
