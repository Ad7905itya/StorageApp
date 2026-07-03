import mongoose from "mongoose";

const connectDB = async () => {
    try {
        mongoose.connection.on("connected", () => {
            console.log("Mongoose connected to DB");
        });

        mongoose.connection.on("error", (err) => {
            console.log("Mongoose connection error:", err);
        });

        mongoose.connection.on("disconnected", () => {
            console.log("Mongoose disconnected from DB");
        });

        await mongoose.connect(process.env.MONGO_URI);
    } catch (error) {
        console.log("Mongoose Connection Error:", error.message);
        process.exit(1);
    }
}

process.on("SIGINT", async () => {
    await mongoose.connection.close();
    console.log("Mongoose disconnected on app termination");
    process.exit(0);
});

export default connectDB;