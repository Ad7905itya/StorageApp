import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'node:dns';

dotenv.config();
dns.setServers(['8.8.8.8', '8.8.4.4']);


export async function connectToMongoDB() {
    try {
        mongoose.connection.on('connected', () => {
            console.log('Connected to MongoDB');
        });

        mongoose.connection.on('error', (err) => {
            console.error('MongoDB connection error:', err);
        });

        await mongoose.connect(process.env.MONGODB_URI);
    } catch (err) {
        console.log("Error connecting to MongoDB:", err.message);
        process.exit(1);
    }
}

await connectToMongoDB();

const shutdown = async () => {
    console.log("Shutting down...");
    await mongoose.connection.close();
    process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);