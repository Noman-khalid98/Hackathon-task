

const mongoose = require('mongoose');

async function main() {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hackathon-project';
        console.log("Attempting to connect to database...");
        await mongoose.connect(mongoUri);
        console.log("Database connected successfully");
    } catch (error) {
        console.error("Error connecting to database:", error.message);
        console.log("Please make sure MongoDB is running or check your connection string");
        process.exit(1);
    }
}

module.exports = main