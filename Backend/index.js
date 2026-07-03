import express from "express";
import dotenv from "dotenv";
import connectDB from "./connection/Mongodb/connectDB.js";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware - order matters!
app.use(express.json());
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
}));

app.get("/", (req, res) => {
    res.send("Hello World!");
});

// Error handling middleware - must be last
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        error: process.env.NODE_ENV === "production" 
            ? "Internal Server Error" 
            : err.message
    });
});

// Start server with database connection
async function startServer() {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`✓ Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();