import mongoose from "mongoose";

const connectDB = async () => {
    try {
        // Connection event listeners
        mongoose.connection.on("connected", () => {
            console.log("✓ MongoDB connected successfully");
        });

        mongoose.connection.on("error", (err) => {
            console.error("✗ MongoDB connection error:", err.message);
        });

        mongoose.connection.on("disconnected", () => {
            console.log("✗ MongoDB disconnected");
        });

        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI, {
            retryWrites: true,
            w: "majority",
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });

        return true;
    } catch (error) {
        console.error("✗ MongoDB Connection Error:", error.message);
        throw error;
    }
};

// Graceful shutdown
process.on("SIGINT", async () => {
    try {
        await mongoose.connection.close();
        console.log("✓ MongoDB disconnected on app termination");
        process.exit(0);
    } catch (error) {
        console.error("Error during shutdown:", error);
        process.exit(1);
    }
});

export default connectDB;