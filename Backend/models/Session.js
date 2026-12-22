import mongoose from "mongoose";

const sessionSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 3600 * 24 * 7
    }
}, {
    strict: 'throw',
});

export const Session = mongoose.model('Session', sessionSchema);