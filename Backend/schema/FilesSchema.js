import mongoose from "mongoose";

export const FilesSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
    },
    extension: {
        type: String,
        required: [true, "Extension is required"],
    },
    parentDirId: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, "Parent Directory ID is required"],
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, "User ID is required"],
    }
}, { timestamps: true, strict: true });