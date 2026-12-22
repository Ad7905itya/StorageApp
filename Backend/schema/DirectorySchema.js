import mongoose from "mongoose";

export const DirectorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
    },
    parentDirId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, "User ID is required"],
    },
    files: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "File",
    }],
    directories: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Directory",
    }]
}, { timestamps: true, strict: true });