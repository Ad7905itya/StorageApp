import mongoose from "mongoose";

export const user = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, "Name is required"],
        minlength: [3, "Name must be at least 3 characters long"],
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Please provide a valid email address"],
        required: [true, "Email is required"],
        unique: true,
    },
    password: {
        type: String,
        trim: true,
        required: [true, "Password is required"],
        match: [/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
            `Password must be at least 8 characters long and include at least one uppercase letter,
             one lowercase letter, one number, and one special character`],
    },
    rootDirId: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, "Root Directory ID is required"],
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    subscriptionPlan: {
        type: String,
        enum: ["free", "basic", "premium"],
        default: "free",
    },
    subscriptionStatus: {
        type: String,
        enum: ["active", "inactive", "trial"],
        default: "inactive",
    }
},
    {
        timestamps: true,
        strict: true,
    }
);