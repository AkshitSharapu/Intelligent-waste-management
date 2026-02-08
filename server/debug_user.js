const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const test = async () => {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-waste-db');
        console.log('Connected.');

        const email = `test_${Date.now()}@test.com`;
        console.log(`Creating user with email: ${email}`);

        const user = new User({
            name: 'Test User',
            email: email,
            password: 'password123',
            role: 'Citizen'
        });

        await user.save();
        console.log('User saved successfully!');

        const found = await User.findOne({ email });
        console.log('User found:', found ? 'Yes' : 'No');

    } catch (e) {
        const errorLog = `
Name: ${e.name}
Message: ${e.message}
Stack: ${e.stack}
JSON: ${JSON.stringify(e, null, 2)}
`;
        require('fs').writeFileSync('error_dump.txt', errorLog);
    } finally {
        await mongoose.disconnect();
    }
};

test();
