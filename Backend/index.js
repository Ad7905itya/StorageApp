import express from "express";
import dotenv from "dotenv";
import connectDB from "./connection/Mongodb/connectDB.js";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

await connectDB();

app.use(express.json());
app.use(cors({
    origin: "*/*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
}));

app.get("/", (req, res) => {
    res.send("Hello World!");
});


app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
});