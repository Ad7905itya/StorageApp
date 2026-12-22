import mongoose from "mongoose";

const OTPSchema = mongoose.Schema({
    email: {
        type: String,
        trim: true,
        required: true,
        unique: true
    },
    otp: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 120
    }
})

export const OTP = mongoose.model('OTP', OTPSchema);