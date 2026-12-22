import "./config/db.js";
import express from "express";
import cors from "cors";
import directoryRoutes from "./routes/directoryRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import checkAuth from "./middleware/auth.js";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
dotenv.config();

const app = express();

const allowedOrigins = [
    `${process.env.CLIENT_URL}`,
    `${process.env.CORS_ORIGIN}`,
].filter(Boolean);

const allowedHostnames = new Set([
    "localhost",
    "10.87.140.170",
]);

app.use(cookieParser());
app.use(express.json());
app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            callback(null, true);
            return;
        }

        try {
            const { hostname } = new URL(origin);
            if (allowedOrigins.includes(origin) || allowedHostnames.has(hostname)) {
                callback(null, true);
                return;
            }
        } catch {
            callback(null, false);
            return;
        }

        callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
}));

app.use("/directory", checkAuth, directoryRoutes);
app.use("/file", checkAuth, fileRoutes);
app.use("/user", userRoutes);

app.use((err, req, res, next) => {
    console.log(err)
    res.status(err.status || 500).json({ message: "Something went wrong!" });
});

app.listen(process.env.PORT, () => {
    console.log(`Server Started on http://localhost:${process.env.PORT}`);
});
